/* eslint-disable prefer-template */
/* eslint-disable @typescript-eslint/dot-notation */
import React, { type CSSProperties } from 'react';
import type {
    RxRenderWidgetProps,
    RxWidgetInfo,
    VisRxWidgetProps,
    VisRxWidgetState,
} from '@iobroker/types-vis-2';
import Generic from "./Generic";
import { Alert, Button, MenuItem, Snackbar, TextField } from "@mui/material";

const styles: Record<string, CSSProperties> = {
    cardContent: {
        flex: 1,
        display: "block",
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
        overflow: "hidden",
    },
    inlineRow: {
        display: "flex",
        gap: 8,
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
    },
};

interface StaticRxData {
    noCard: boolean;
    instance: string;
    MessageType: string;
}

type MessageType = "email" | "telegram" | "whatsapp" | "signal" | "pushbullet";
type Priority = "information" | "important" | "urgent";
type SendStatus = { severity: "success" | "error"; text: string } | null;

const ADAPTERS: Record<MessageType, string> = {
    email: "email",
    telegram: "telegram",
    whatsapp: "whatsapp-cmb",
    signal: "signal-cmb",
    pushbullet: "pushbullet",
};

function isMessageType(value: string): value is MessageType {
    return Object.prototype.hasOwnProperty.call(ADAPTERS, value);
}

function isPriority(value: string): value is Priority {
    return value === "information" || value === "important" || value === "urgent";
}

interface StaticState extends VisRxWidgetState {
    showDialog: number | null;
    objects: { common: ioBroker.StateCommon; _id: string; isChart: boolean }[];
    sending?: boolean;
    sendStatus?: SendStatus;
}

export default class InformMyLandlordWidget extends Generic<StaticRxData, StaticState> {
    private isSending = false;
    private readonly refCardContent: React.RefObject<HTMLDivElement | null> = React.createRef();
    private lastRxData: string | undefined;
    private updateTimeout: ReturnType<typeof setTimeout> | undefined;
    private messageInputRef: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null> = React.createRef();
    private priorityInputRef: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null> = React.createRef();

    constructor(props: VisRxWidgetProps) {
        super(props);
        this.refCardContent = React.createRef();
        this.messageInputRef = React.createRef();
        this.priorityInputRef = React.createRef();
    }

    static getWidgetInfo(): RxWidgetInfo {
        return {
            id: "tplInformMyLandlordWidget",                 // Unique widget type ID. Should start with `tpl` followed
            visSet: "vis-2-widgets-weather-and-heating",        // Unique ID of widget set

           
            visName: "InformMyLandlordWidgetWidget",                     // Name of widget
            visWidgetLabel: "vis_2_widgets-InformMyLandlord", // Label of widget
            visWidgetColor: "#005cc4",               // Optional widget color. If not set, default color of widget set will be used.
            visResizeLocked: false,                   // require, that width is always equal to height
            visResizable: true,                     // widget is not resizable
            visDraggable: true,                     // widget is not draggable
            visAttrs: [
                {
                    // check here all possible types https://github.com/ioBroker/ioBroker.vis/blob/react/src/src/Attributes/Widget/SCHEMA.md
                    name: "common", // group name
                    label: "common", // group label

                    fields: [

                        {
                            name: "noCard",
                            label: "without_card",
                            type: "checkbox",
                        },
                        {
                            name: "MessageType",    // name in data structure
                            label: "MessageType", // translated field label
                            type: "select",
                            options: [
                                {
                                    value: "email",
                                    label: "Email"
                                },
                                {
                                    value: "telegram",
                                    label: "Telegram"
                                },
                                {
                                    value: "whatsapp",
                                    label: "WhatsApp"
                                },
                                {
                                    value: "signal",
                                    label: "Signal"
                                },
                                {
                                    value: "pushbullet",
                                    label: "Pushbullet"
                                },
                            ],
                            default: "email",
                        },

                        {
                            name: "instance",    // name in data structure
                            label: "instance", // translated field label
                            type: "instance",
                            default: "email.0",
                            //onChange: setDataStructures,
                        },
                    ],
                },








                
            ],
            visPrev: "widgets/vis-2-widgets-weather-and-heating/img/vis-widget-InformMyLandlord.svg",
        };
    }


    // Do not delete this method. It is used by vis to read the widget configuration.
    getWidgetInfo(): RxWidgetInfo {
    return InformMyLandlordWidget.getWidgetInfo();
    }


    onSend = async (): Promise<void> => {
        if (this.isSending) {
            return;
        }

        this.isSending = true;
        this.setState({ sending: true, sendStatus: null });
        try {
            const message = this.messageInputRef.current?.value.trim() || "";
            const messageType = this.state.rxData.MessageType;
            const instance = this.state.rxData.instance?.trim() || "";
            const priorityValue = this.priorityInputRef.current?.value || "information";

            if (!message) {
                throw new Error(Generic.t("emptyMessage"));
            }
            if (!isMessageType(messageType)) {
                throw new Error(Generic.t("invalidMessageType"));
            }
            if (!isPriority(priorityValue)) {
                throw new Error(Generic.t("invalidPriority"));
            }

            const adapter = ADAPTERS[messageType];
            if (!instance.startsWith(`${adapter}.`)) {
                throw new Error(Generic.t("invalidInstance"));
            }

            const instanceId = `system.adapter.${instance}`;
            const instanceObject = await this.props.context.socket.getObject(instanceId);
            if (!instanceObject || instanceObject.type !== "instance") {
                throw new Error(Generic.t("invalidInstance"));
            }
            if (instanceObject.common.enabled === false) {
                throw new Error(Generic.t("disabledInstance"));
            }

            const alive = await this.props.context.socket.getState(`${instanceId}.alive`);
            if (!alive || alive.val !== true) {
                throw new Error(Generic.t("inactiveInstance"));
            }

            const priorityLabel = Generic.t(priorityValue);
            const textWithPriority = `[${priorityLabel}] ${message}`;
            let payload: Record<string, string | boolean>;
            if (messageType === "email") {
                payload = { subject: `[${priorityLabel}] ioBroker`, text: message };
            } else if (messageType === "pushbullet") {
                payload = { type: "note", title: `[${priorityLabel}] ioBroker`, message };
            } else {
                payload = { text: textWithPriority };
            }

            if (messageType === "pushbullet") {
                this.props.context.socket.sendTo(instance, "send", payload).catch((error: unknown) => {
                    const details = error instanceof Error ? error.message : String(error);
                    this.setState({ sendStatus: { severity: "error", text: `${Generic.t("sendFailed")}: ${details}` } });
                });
                this.setState({ sendStatus: { severity: "success", text: Generic.t("sendSubmitted") } });
                return;
            }

            const result = await this.props.context.socket.sendTo(instance, "send", payload);
            if (result && typeof result === "object" && "error" in result && result.error) {
                throw new Error(typeof result.error === "string" ? result.error : Generic.t("sendFailed"));
            }

            this.setState({ sendStatus: { severity: "success", text: Generic.t("sendSuccess") } });
        } catch (error) {
            const details = error instanceof Error ? error.message : String(error);
            this.setState({ sendStatus: { severity: "error", text: `${Generic.t("sendFailed")}: ${details}` } });
        } finally {
            this.isSending = false;
            this.setState({ sending: false });
        }
    };

    createView(): React.JSX.Element {
        const status = this.state.sendStatus;

        return <>
            <div ref={this.refCardContent} style={styles.cardContent}>
                <div style={styles.inlineRow}>
                    <TextField
                        select
                        inputRef={this.priorityInputRef}
                        defaultValue="information"
                        label={Generic.t("Priority")}
                        variant="outlined"
                        size="small"
                        style={{ minWidth: 160 }}
                    >
                        <MenuItem value="information">{Generic.t("information")}</MenuItem>
                        <MenuItem value="important">{Generic.t("important")}</MenuItem>
                        <MenuItem value="urgent">{Generic.t("urgent")}</MenuItem>
                    </TextField>

                    <TextField
                        inputRef={this.messageInputRef}
                        label={Generic.t("Message")}
                        variant="outlined"
                        size="small"
                        fullWidth
                        multiline
                        rows={6}
                    />

                    <Button
                        variant="contained"
                        color="primary"
                        onClick={this.onSend}
                        disabled={Boolean(this.state.sending)}
                    >
                        {Generic.t("send")}
                    </Button>
                </div>
            </div>
            <Snackbar
                open={Boolean(status)}
                autoHideDuration={6000}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
                onClose={() => this.setState({ sendStatus: null })}
            >
                {status ? (
                    <Alert severity={status.severity} variant="filled" onClose={() => this.setState({ sendStatus: null })}>
                        {status.text}
                    </Alert>
                ) : undefined}
            </Snackbar>
        </>;
    }

    renderWidgetBody(props: RxRenderWidgetProps): React.JSX.Element | React.JSX.Element[] | null {
        super.renderWidgetBody(props);

        let size;
        if (!this.refCardContent.current) {
            setTimeout(() => this.forceUpdate(), 50);
        } else {
            size = this.refCardContent.current.offsetHeight;
        }

        console.log(`InformMyLandlordWidget: size ${size}`);

        const content = this.createView();


        if (this.state.rxData.noCard || props.widget.usedInWidget) {
            console.log("nur content");
            return content;
        }

    console.log("InformMyLandlordWidget: wrap content");

        return this.wrapContent(content, null, { textAlign: "center" });
    }
}