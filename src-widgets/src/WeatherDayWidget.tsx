/* eslint-disable prefer-template */
/* eslint-disable @typescript-eslint/dot-notation */
/// <reference types="vite/client" />

import React, { type CSSProperties } from 'react';
import type {
    RxRenderWidgetProps,
    RxWidgetInfo,
    VisRxWidgetProps,
    WidgetData,
    VisRxWidgetState,
    RxWidgetInfoAttributesField,
    RxWidgetInfoFieldChangeHandler
} from '@iobroker/types-vis-2';
//import type { LegacyConnection } from '@iobroker/adapter-react-v5';

import { Grid }  from "@mui/material";

import Generic from "./Generic";

const styles: Record<string, CSSProperties> = {
    cardContent: {
        flex: 1,
        display: "block",
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
        overflow: "hidden",
    },
};


// windicons anzeigen
// sunshineduration nur für heute
// neue Icons für Aufgang und Untergang, alles möglichst in eine Zeile






function importAllImages(   imageModules: Record<string, { default: string }>): Record<string, string> {
    const imageMap: Record<string, string> = {};

    for (const path in imageModules) {
        const fileName = path.split('/').pop()?.replace(/\.[^/.]+$/, '');
        const mod = imageModules[path];
        if (fileName && mod?.default) {
            imageMap[fileName] = mod.default;
        }
    }

    return imageMap;
}

// weather icons
const icons_weather_galeria1 = importAllImages(import.meta.glob('./assets/icons/tiempo-weather/galeria1/*.png', { eager: true }));
const icons_weather_galeria2 = importAllImages(import.meta.glob('./assets/icons/tiempo-weather/galeria2/*.png', { eager: true }));
const icons_weather_galeria3 = importAllImages(import.meta.glob('./assets/icons/tiempo-weather/galeria3/*.png', { eager: true }));
const icons_weather_galeria4 = importAllImages(import.meta.glob('./assets/icons/tiempo-weather/galeria4/*.png', { eager: true }));
const icons_weather_galeria5_color = importAllImages(import.meta.glob('./assets/icons/tiempo-weather/galeria5/PNG/Color/*.png', { eager: true }));
const icons_weather_galeria5_white = importAllImages(import.meta.glob('./assets/icons/tiempo-weather/galeria5/PNG/White/*.png', { eager: true }));
const icons_weather_galeria6 = importAllImages(import.meta.glob('./assets/icons/tiempo-weather/galeria6/*.png', { eager: true }));
const icons_weather_galeria7 = importAllImages(import.meta.glob('./assets/icons/tiempo-weather/galeria7/*.png', { eager: true }));

//wind icons
const icons_wind_galeria1 = importAllImages(import.meta.glob('./assets/icons/viento-wind/galeria1/*.png', { eager: true }));
const icons_wind_galeria2 = importAllImages(import.meta.glob('./assets/icons/viento-wind/galeria2-Beaufort/*.png', { eager: true }));
const icons_wind_Beaufort = importAllImages(import.meta.glob('./assets/icons/viento-wind/Beaufort-White/*.png', { eager: true }));

// moon icons
const icons_moon = importAllImages(import.meta.glob('./assets/icons/luna-moon/*.png', { eager: true }));

type WidgetSocket = Parameters<RxWidgetInfoFieldChangeHandler>[3];

const brightSkyConditionIcons: Record<string, number> = {
    dry: 1,
    cloudy: 3,
    fog: 4,
    rain: 10,
    sleet: 15,
    snow: 18,
    hail: 16,
    thunderstorm: 13,
};

const mapBrightskyConditionToIcon = (condition: unknown): number | undefined => {
    if (typeof condition !== "string") {
        return undefined;
    }
    return brightSkyConditionIcons[condition.toLowerCase()];
};

const formatBrightskyDate = (value: string | number): string => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString();
};

const formatBrightskyTime = (value: unknown, isBrightsky: boolean): string | undefined => {
    if (value === null || value === undefined) {
        return undefined;
    }
    if (typeof value !== "string" && typeof value !== "number") {
        return undefined;
    }
    if (!isBrightsky) {
        return String(value);
    }
    if (typeof value === "number" || (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value))) {
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? undefined : date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
    }
    return String(value);
};

const setDataStructures = async (
    field: RxWidgetInfoAttributesField,
    data: WidgetData,
    changeData: (newData: WidgetData) => void,
    socket: WidgetSocket,
): Promise<void> => {

    console.log(`set new datastructure instance ${data["instance"]} ${data["location"]}`);

    const instance = typeof data["instance"] === "string" && data["instance"] ? data["instance"] : "DasWetter.0";
    const adapter = instance.split(".")[0].toLowerCase();
    const day2show = adapter === "brightsky"
        ? data["day2showBrightsky"] || data["day2show"] || "0"
        : data["day2show"] || "0";
    const dayIndex = Number(day2show);
    const location = data["location"] || "Location_2";
    const oidFields = [
        "oid_dayname", "oid_date", "oid_temp_max", "oid_temp_min", "oid_symbol_description", "oid_symbol",
        "oid_wind_symbol", "oid_wind_value", "oid_windgusts_value", "oid_sunshine_duration", "oid_moon_symbol",
        "oid_moon_in", "oid_moon_out", "oid_moon_illumination", "oid_sun_in", "oid_sun_out",
    ];
    for (const oidField of oidFields) {
        data[oidField] = "";
    }

    if (adapter === "daswetter" && Number.isInteger(dayIndex) && dayIndex >= 0 && dayIndex < 5 && location) {
        const instance_part = instance;
        //const datastructure_part = datastructure;
        const location_part = location;
        let day_part = "Day_1";
        switch (day2show) {
            case "0": day_part = "Day_1"; break;
            case "1": day_part = "Day_2"; break;
            case "2": day_part = "Day_3"; break;
            case "3": day_part = "Day_4"; break;
            case "4": day_part = "Day_5"; break;
            default: day_part = "Day_1"; break;
        }

        /*
        data["oid_dayname"] = `${instance_part}.${datastructure_part}.Location_1.${day_part}.day_name`;
        data["oid_date"] = `${instance_part}.${datastructure_part}.Location_1.${day_part}.day_value`;
        data["oid_temp_max"] = `${instance_part}.${datastructure_part}.Location_1.${day_part}.tempmax_value`;
        data["oid_temp_min"] = `${instance_part}.${datastructure_part}.Location_1.${day_part}.tempmin_value`;
        data["oid_symbol_description"] = `${instance_part}.${datastructure_part}.Location_1.${day_part}.symbol_desc`;
        data["oid_symbol"] = `${instance_part}.${datastructure_part}.Location_1.${day_part}.symbol_value`;
        data["oid_wind_symbol"] = `${instance_part}.${datastructure_part}.Location_1.${day_part}.wind_symbol`;
        data["oid_wind_value"] = `${instance_part}.${datastructure_part}.Location_1.${day_part}.wind_value`;
        data["oid_windgusts_value"] = `${instance_part}.${datastructure_part}.Location_1.${day_part}.windgusts_value`;
        data["oid_sunshine_duration"] = `${instance_part}.${datastructure_part}.Location_1.${day_part}.sunshineDuration`;
        */

        data["oid_dayname"] = `${instance_part}.${location_part}.ForecastDaily.${day_part}.NameOfDay`;
        data["oid_date"] = `${instance_part}.${location_part}.ForecastDaily.${day_part}.date`;
        data["oid_temp_max"] = `${instance_part}.${location_part}.ForecastDaily.${day_part}.Temperature_Max`;
        data["oid_temp_min"] = `${instance_part}.${location_part}.ForecastDaily.${day_part}.Temperature_Min`;
        data["oid_symbol_description"] = `${instance_part}.${location_part}.ForecastDaily.${day_part}.symbol_description`;
        data["oid_symbol"] = `${instance_part}.${location_part}.ForecastDaily.${day_part}.symbol`;
        data["oid_wind_symbol"] = "";
        data["oid_wind_value"] = `${instance_part}.${location_part}.ForecastDaily.${day_part}.Wind_Speed`;
        data["oid_windgusts_value"] = `${instance_part}.${location_part}.ForecastDaily.${day_part}.Wind_Gust`;
        data["oid_sunshine_duration"] = `${instance_part}.${location_part}.ForecastDaily.${day_part}.sunshineduration`;


        data["oid_moon_symbol"] = `${instance_part}.${location_part}.ForecastDaily.${day_part}.Moon_symbol`;
        data["oid_moon_in"] = `${instance_part}.${location_part}.ForecastDaily.${day_part}.Moon_in`;
        data["oid_moon_out"] = `${instance_part}.${location_part}.ForecastDaily.${day_part}.Moon_out`;
        data["oid_moon_illumination"] = `${instance_part}.${location_part}.ForecastDaily.${day_part}.Moon_illumination`;

        data["oid_sun_in"] = `${instance_part}.${location_part}.ForecastDaily.${day_part}.Sun_in`;
        data["oid_sun_out"] = `${instance_part}.${location_part}.ForecastDaily.${day_part}.Sun_out`;



        /*
        neue OID's ab DasWetter@4.x.x

        max. 5 Days
        verschiedene locations
        Wind-symbol wird nicht zur Verfügung gestellt

        daswetter.0.location_2.ForecastDaily.Day_1.NameOfDay
        daswetter.0.location_2.ForecastDaily.Day_1.date
        daswetter.0.location_2.ForecastDaily.Day_1.Temperature_Max
        daswetter.0.location_2.ForecastDaily.Day_1.Temperature_Min
        daswetter.0.location_2.ForecastDaily.Day_1.symbol_description
        daswetter.0.location_2.ForecastDaily.Day_1.symbol

        daswetter.0.location_2.ForecastDaily.Day_1.Wind_Speed
        daswetter.0.location_2.ForecastDaily.Day_1.Wind_Gust
        daswetter.0.location_2.ForecastDaily.Day_1.sunshineduration


        */
    } else if (adapter === "brightsky" && Number.isInteger(dayIndex) && dayIndex >= 0 && dayIndex < 7) {
        const index = dayIndex.toString().padStart(2, "0");
        const forecast = `${instance}.daily.${index}`;
        const timestamp = await socket.getObject(`${forecast}.timestamp`);
        if (timestamp) {
            data["oid_dayname"] = `${forecast}.dayName_long`;
            data["oid_date"] = `${forecast}.timestamp`;
            data["oid_temp_max"] = `${forecast}.temperature_max`;
            data["oid_temp_min"] = `${forecast}.temperature_min`;
            data["oid_symbol_description"] = `${forecast}.conditionUI`;
            data["oid_symbol"] = `${forecast}.condition`;
            data["oid_wind_value"] = `${forecast}.wind_speed`;
            data["oid_windgusts_value"] = `${forecast}.wind_gust_speed`;
            data["oid_moon_in"] = `${forecast}.moonrise`;
            data["oid_moon_out"] = `${forecast}.moonset`;
            data["oid_moon_illumination"] = `${forecast}.moon_illumination`;
            data["oid_sun_in"] = `${forecast}.sunrise`;
            data["oid_sun_out"] = `${forecast}.sunset`;
        }
    }

    changeData(data);
};

interface StaticRxData {
    noCard: boolean;
    widgetTitle: string;
    instance: string; // name of instance, e.g. daswetter.0
    //datastructure: string; // name of datastructure, e.g. NextDaysDetailed
    day2show: string; // selected day for weather adapters with a five-day forecast
    day2showBrightsky: string; // selected daily forecast slot for Brightsky
    iconset: string; // iconset to use, e.g. galeria1, galeria2, etc.
    windiconset: string; // wind iconset to use, e.g. galeria1, galeria2, Beaufort
    oid_dayname: string; // OID for day name, e.g. daswetter.0.NextHours.Location_1.Day_1.day_name
    oid_date: string; // OID for date, e.g. daswetter.0.NextHours.Location_1.Day_1.day_value
    oid_temp_max: string; // OID for max temperature, e.g. daswetter.0.NextHours.Location_1.Day_1.tempmax_value
    oid_temp_min: string; // OID for min temperature, e.g. daswetter.0.NextHours.Location_1.Day_1.tempmin_value
    oid_symbol_description: string; // OID for symbol description, e.g. daswetter.0.NextHours.Location_1.Day_1.symbol_desc
    oid_symbol: string; // OID for weather symbol, e.g. daswetter.0.NextHours.Location_1.Day_1.symbol_value
    oid_wind_symbol: string; // OID for wind symbol, e.g. daswetter.0.NextHours.Location_1.Day_1.wind_symbol
    oid_wind_value: string; // OID for wind value, e.g. daswetter.0.NextHours.Location_1.Day_1.wind_value
    oid_windgusts_value: string; // OID for wind gusts value, e.g. daswetter.0.NextHours.Location_1.Day_1.windgusts_value
    oid_sunshine_duration: string; // OID for sunshine duration, e.g. daswetter.0.NextHours.Location_1.Day_1.sunshineDuration
    oid_moon_symbol: string; //OIF for moon symbol, e.g. daswetter.0.location_2.ForecastDaily.Day_1.Moon_symbol
    oid_moon_in: string;
    oid_moon_out: string;
    oid_moon_illumination: string;
    oid_sun_in: string;
    oid_sun_out: string;

    decimalplaces4Temp:number
}

interface StaticState extends VisRxWidgetState {
    showDialog: number | null;
    objects: { common: ioBroker.StateCommon; _id: string; isChart: boolean }[];
}

export default class WeatherDayWidget extends Generic<StaticRxData, StaticState> {
    private readonly refCardContent: React.RefObject<HTMLDivElement | null> = React.createRef();
    private lastRxData: string | undefined;
    private updateTimeout: ReturnType<typeof setTimeout> | undefined;
    constructor(props: VisRxWidgetProps) {
        super(props);
        this.refCardContent = React.createRef();
    }

    static getWidgetInfo(): RxWidgetInfo {
        return {
            id: "tplWeatherDayWidget",                 // Unique widget type ID. Should start with `tpl` followed
            visSet: "vis-2-widgets-weather-and-heating",        // Unique ID of widget set

            //visset -> see WeatherWidget
            //visSetLabel: "vis-2-widgets-weather",   // Widget set translated label (should be defined only in one widget of set)
            //visSetColor: "#cf00ff",                 // Color of widget set. If not set, default color of widget set will be used.
            visName: "WeatherDayWidget",                     // Name of widget
            visWidgetLabel: "vis_2_widgets-weatherday", // Label of widget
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
                            name: "instance",    // name in data structure
                            label: "instance", // translated field label
                            type: "instance",
                            adapters: ["daswetter", "weatherunderground", "brightsky"].join(","),
                            default: "daswetter.0",
                            onChange: setDataStructures,
                        },
                        {
                            name: "location",    // name in data structure
                            label: "location oid part", // translated field label
                            type: "text",
                            default: "location_1",
                            tooltip: "location part of OID to auto complete OID settings",
                            hidden: "!data.instance || !data.instance.includes('daswetter')",
                            onChange: setDataStructures,
                        },

                        /*
                        {
                            name: "datastructure",    // name in data structure
                            label: "datastructure", // translated field label
                            type: "select",
                            options: [
                                {
                                    value: "NextDaysDetailed",
                                    label: "datastructure_nextdaysdetailed"
                                },
                                {
                                    value: "NextHours",
                                    label: "datastructure_nexthours"
                                },
                                {
                                    value: "NextHours2",
                                    label: "datastructure_nexthours2"
                                },
                            ],
                            default: "NextHours",
                            onChange: setDataStructures,
                        },
                        */
                        {
                            name: "day2show",
                            label: "day2show",
                            type: "select",
                            options: [
                                { value: "0", label: "day2show_today" },
                                { value: "1", label: "day2show_today+1" },
                                { value: "2", label: "day2show_today+2" },
                                { value: "3", label: "day2show_today+3" },
                                { value: "4", label: "day2show_today+4" },
                            ],
                            default: "0",
                            hidden: "data.instance && data.instance.includes('brightsky')",
                            onChange: setDataStructures,
                        },
                        {
                            name: "day2showBrightsky",
                            label: "day2show",
                            type: "select",
                            options: [
                                { value: "0", label: "day2show_today" },
                                { value: "1", label: "day2show_today+1" },
                                { value: "2", label: "day2show_today+2" },
                                { value: "3", label: "day2show_today+3" },
                                { value: "4", label: "day2show_today+4" },
                                { value: "5", label: "day2show_today+5" },
                                { value: "6", label: "day2show_today+6" },
                            ],
                            default: "0",
                            hidden: "!data.instance || !data.instance.includes('brightsky')",
                            onChange: setDataStructures,
                        },

                        {
                            name: "iconset",    // name in data structure
                            label: "iconset", // translated field label
                            type: "select",
                            options: [
                                {
                                    value: "galeria1",
                                    label: "iconset_galeria1"
                                },
                                {
                                    value: "galeria2",
                                    label: "iconset_galeria2"
                                },
                                {
                                    value: "galeria3",
                                    label: "iconset_galeria3"
                                },
                                {
                                    value: "galeria4",
                                    label: "iconset_galeria4"
                                },
                                {
                                    value: "galeria5_white",
                                    label: "iconset_galeria5_white"
                                },
                                {
                                    value: "galeria5_color",
                                    label: "iconset_galeria5_color"
                                },
                                {
                                    value: "galeria6",
                                    label: "iconset_galeria6"
                                },
                                {
                                    value: "galeria7",
                                    label: "iconset_galeria7"
                                },
                            ],
                            default: "galeria7",
                            onChange: setDataStructures,
                        },


                        {
                            name: "windiconset",    // name in data structure
                            label: "windiconset", // translated field label
                            type: "select",
                            options: [
                                {
                                    value: "galeria1",
                                    label: "windiconset_galeria1"
                                },
                                {
                                    value: "galeria2",
                                    label: "windiconset_galeria2"
                                },
                                {
                                    value: "Beaufort",
                                    label: "windiconset_beaufort"
                                },
                            ],
                            default: "galeria1",
                            onChange: setDataStructures,
                        },

                        {
                            name: "decimalplaces4Temp",    // name in data structure
                            label: "decimalplaces4Temp", // translated field label
                            type: "number",
                            default: 2,
                            min: 0,
                            max: 5,
                        },

                    ],
                },
                {
                    name: "OIDS", // group name
                    label: "OIDS", // group label
                    fields: [
                        {
                            name: "oid_dayname",    // name in data structure
                            label: "oiddayname", // translated field label
                            type: "id",
                            default: "daswetter.0.location_1.ForecastDaily.Day_1.NameOfDay",
                        },
                        {
                            name: "oid_date",    // name in data structure
                            label: "oiddate", // translated field label
                            type: "id",
                            default: "daswetter.0.location_1.ForecastDaily.Day_1.date",
                        },
                        {
                            name: "oid_temp_max",    // name in data structure
                            label: "oidtempmax", // translated field label
                            type: "id",
                            default: "daswetter.0.location_1.ForecastDaily.Day_1.Temperature_Max",
                        },
                        {
                            name: "oid_temp_min",    // name in data structure
                            label: "oidtempmin", // translated field label
                            type: "id",
                            default: "daswetter.0.location_1.ForecastDaily.Day_1.Temperature_Min",
                        },
                        {
                            name: "oid_symbol_description",    // name in data structure
                            label: "oidsymboldescription", // translated field label
                            type: "id",
                            default: "daswetter.0.location_1.ForecastDaily.Day_1.symbol_description",
                        },
                        {
                            name: "oid_symbol",    // name in data structure
                            label: "oidsymbol", // translated field label
                            type: "id",
                            default: "daswetter.0.location_1.ForecastDaily.Day_1.symbol",
                        },

                        {
                            name: "oid_wind_symbol",    // name in data structure
                            label: "oidwindsymbol", // translated field label
                            type: "id",
                            default: "",
                        },

                        {
                            name: "oid_wind_value",    // name in data structure
                            label: "oidwindvalue", // translated field label
                            type: "id",
                            default: "daswetter.0.location_1.ForecastDaily.Day_1.Wind_Speed",
                        },
                        {
                            name: "oid_windgusts_value",    // name in data structure
                            label: "oidwindgustsvalue", // translated field label
                            type: "id",
                            default: "daswetter.0.location_1.ForecastDaily.Day_1.Wind_Gust",
                        },
                        {
                            name: "oid_sunshine_duration",    // name in data structure
                            label: "oidsunshineduration", // translated field label
                            type: "id",
                            default: "daswetter.0.location_1.ForecastDaily.Day_1.sunshineduration",
                        },
                        {
                            name: "oid_moon_symbol",    // name in data structure
                            label: "oidmoonsymbol", // translated field label
                            type: "id",
                            default: "daswetter.0.location_1.ForecastDaily.Day_1.Moon_symbol",
                        },
                        {
                            name: "oid_moon_in",    // name in data structure
                            label: "oidmoonin", // translated field label
                            type: "id",
                            default: "daswetter.0.location_1.ForecastDaily.Day_1.Moon_in",
                        },
                        {
                            name: "oid_moon_out",    // name in data structure
                            label: "oidmoonout", // translated field label
                            type: "id",
                            default: "daswetter.0.location_1.ForecastDaily.Day_1.Moon_out",
                        },
                        {
                            name: "oid_moon_illumination",    // name in data structure
                            label: "oidmoonillumination", // translated field label
                            type: "id",
                            default: "daswetter.0.location_1.ForecastDaily.Day_1.Moon_illumination",
                        },
                        {
                            name: "oid_sun_in",    // name in data structure
                            label: "oidsunin", // translated field label
                            type: "id",
                            default: "daswetter.0.location_1.ForecastDaily.Day_1.Sun_in",
                        },
                        {
                            name: "oid_sun_out",    // name in data structure
                            label: "oidsunout", // translated field label
                            type: "id",
                            default: "daswetter.0.location_1.ForecastDaily.Day_1.Sun_out",
                        },
                    ],
                },
            ],
            visPrev: "widgets/vis-2-widgets-weather-and-heating/img/vis-widget-weatherday.png",
        };
    }

    // Do not delete this method. It is used by vis to read the widget configuration.
    getWidgetInfo(): RxWidgetInfo {
        return WeatherDayWidget.getWidgetInfo();
    }

    





    renderWidgetBody(props: RxRenderWidgetProps): React.JSX.Element | React.JSX.Element[] | null {

        //super.renderWidgetBody(props);
        const baseRender = (Generic.prototype as any).renderWidgetBody;
        if (typeof baseRender === 'function') {
            baseRender.call(this, props);
        }


        let size;
        //if (!this.refCardContent.current) {
        //    setTimeout(() => this.forceUpdate(), 50);
        //} else {
        if (this.refCardContent.current) {
            size = this.refCardContent.current.offsetHeight;
        }

        console.log("React identity:", React);
        console.log("React version:", React.version);
        console.log("React dispatcher exists:", !!(React as any).__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED?.ReactCurrentDispatcher);
        console.log("window.React:", (window as any).React);
        console.log("same instance:", React === (window as any).React);

        console.log(`wdw chart: size ${size}`);

        const iconlabelset = this.state.rxData["iconset"];
        const windiconlabelset = this.state.rxData["windiconset"];
        const isBrightsky = this.state.rxData["instance"].toLowerCase().includes("brightsky");

        //weather symbol
        const rawWeatherIcon = this.state.values[`${this.state.rxData["oid_symbol"]}.val`];
        const weather_icon = isBrightsky ? mapBrightskyConditionToIcon(rawWeatherIcon) : rawWeatherIcon;

        let src_icon_weather: string | null = null;
        let src_icon_weather_name = "";

        //const tobj = Object.fromEntries(icons_weather_galeria1);
        //const tjson = JSON.stringify(tobj);
        //console.warn("icons_weather_galeria1 " + tjson);

        let weatherimage: string | undefined = isBrightsky ? undefined : icons_weather_galeria1["1"];

        if (!isBrightsky) {
            src_icon_weather = weatherimage ?? null;
            src_icon_weather_name = weatherimage ?? "";
        }

        //console.warn("1111");

        if (weather_icon != null && typeof weather_icon !== 'undefined') {

            //console.log("weather icon " + weather_icon + " / " + weather_icon.toString() + " / " + typeof weather_icon);


            switch (iconlabelset) {
                case "galeria1":
                    weatherimage = icons_weather_galeria1[weather_icon.toString()];
                    break;
                case "galeria2":
                    weatherimage = icons_weather_galeria2[weather_icon.toString()];
                    break;
                case "galeria3":
                    weatherimage = icons_weather_galeria3[weather_icon.toString()];
                    break;
                case "galeria4":
                    weatherimage = icons_weather_galeria4[weather_icon.toString()];
                    break;
                case "galeria5_white":
                    weatherimage = icons_weather_galeria5_white[weather_icon.toString()];
                    break;
                case "galeria5_color":
                    weatherimage = icons_weather_galeria5_color[weather_icon.toString()];
                    break;
                case "galeria6":
                    weatherimage = icons_weather_galeria6[weather_icon.toString()];
                    break;
                case "galeria7":
                    weatherimage = icons_weather_galeria7[weather_icon.toString()];
                    break;
                default:
                    console.warn("weather no iconlabelset found " + iconlabelset);
                    weatherimage = icons_weather_galeria1[weather_icon.toString()];
                    break;
            }
            if (weatherimage != null && typeof weatherimage !== 'undefined') {
                src_icon_weather = weatherimage;
                //src_icon_weather_name = weatherimage.name;
            } else {
                console.warn("weather image not found " + iconlabelset + " / " + weather_icon);
            }
        }



        console.log(`weather icon ${weather_icon} = ${src_icon_weather_name}  ` + typeof weather_icon);

        //wind symbol
        const wind_icon = this.state.values[`${this.state.rxData["oid_wind_symbol"]}.val`];

        let src_icon_wind = null;
        let src_icon_wind_name = "";

        //const tobj = Object.fromEntries(icons_wind_galeria1);
        //const tjson = JSON.stringify(tobj);
        //console.warn("icons_wind_galeria1 " + tjson);

        //console.warn("1111 " + windiconlabelset + "/ " + wind_icon);


        if (wind_icon != null && typeof wind_icon !== 'undefined') {

            let windimage = icons_wind_galeria1["1"];

            src_icon_wind = windimage;
            src_icon_wind_name = windimage;

            switch (windiconlabelset) {
                case "galeria1":
                    //src_icon_wind = icons_wind_galeria1[wind_icon];
                    windimage = icons_wind_galeria1[wind_icon.toString()];
                    break;
                case "galeria2":
                    //src_icon_wind = icons_wind_galeria2[wind_icon];
                    windimage = icons_wind_galeria2[wind_icon.toString()];
                    break;
                case "Beaufort":
                    //src_icon_wind = icons_wind_Beaufort[wind_icon];
                    windimage = icons_wind_Beaufort[wind_icon.toString()];
                    break;
                default:
                    console.warn("no windiconlabelset found " + windiconlabelset);
                    //src_icon_wind = icons_wind_galeria1[wind_icon];
                    windimage = icons_wind_galeria1[wind_icon.toString()];
                    break;
            }
            if (windimage != null && typeof windimage !== 'undefined') {
                src_icon_wind = windimage;
                //src_icon_wind_name = windimage.name;
            } else {
                console.warn("wind image not found " + windiconlabelset + " / " + wind_icon);
            }
        }

        console.log(`wind icon ${wind_icon} = ${src_icon_wind_name} ` + typeof wind_icon);

        //moon symbol
        const moon_icon = this.state.values[`${this.state.rxData["oid_moon_symbol"]}.val`];

        let src_icon_moon = null;
        let src_icon_moon_name = "";





        if (moon_icon != null && typeof moon_icon !== 'undefined') {

            let moonimage = icons_moon["1"];

            src_icon_moon = moonimage;
            src_icon_moon_name = moonimage;

            moonimage = icons_moon[moon_icon.toString()];

            if (moonimage != null && typeof moonimage !== 'undefined') {
                src_icon_moon = moonimage;
                //src_icon_wind_name = windimage.name;
            } else {
                console.warn("moon image not found " + moon_icon);
            }
        }

        console.log(`moon icon ${moon_icon} = ${src_icon_moon_name} ` + typeof moon_icon);

        //================

        const dayName = this.state.values[`${this.state.rxData["oid_dayname"]}.val`];
        const rawDate = this.state.values[`${this.state.rxData["oid_date"]}.val`];
        const date = isBrightsky && (typeof rawDate === "string" || typeof rawDate === "number")
            ? formatBrightskyDate(rawDate)
            : rawDate;

        const sundurationval = this.state.values[`${this.state.rxData["oid_sunshine_duration"]}.val`];
        const sundurationNumber = sundurationval === null || sundurationval === undefined || sundurationval === "" ? null : Number(sundurationval);
        const sunduration = sundurationNumber !== null && Number.isFinite(sundurationNumber) ? sundurationNumber : null;

        const moon_in = formatBrightskyTime(this.state.values[`${this.state.rxData["oid_moon_in"]}.val`], isBrightsky);
        const moon_out = formatBrightskyTime(this.state.values[`${this.state.rxData["oid_moon_out"]}.val`], isBrightsky);
        const moon_illumination = this.state.values[`${this.state.rxData["oid_moon_illumination"]}.val`];

        const sun_in = formatBrightskyTime(this.state.values[`${this.state.rxData["oid_sun_in"]}.val`], isBrightsky);
        const sun_out = formatBrightskyTime(this.state.values[`${this.state.rxData["oid_sun_out"]}.val`], isBrightsky);
        const windValue = this.state.values[`${this.state.rxData["oid_wind_value"]}.val`];
        const windGustValue = this.state.values[`${this.state.rxData["oid_windgusts_value"]}.val`];

        this.DecimalPlaces4Temps = this.state.rxData["decimalplaces4Temp"] !== undefined ? this.state.rxData["decimalplaces4Temp"] : 2;
        const formatTemperature = (value: unknown): number | null => {
            if (value === null || value === undefined || value === "") {
                return null;
            }
            const numericValue = Number(value);
            return Number.isFinite(numericValue) ? this.format2Number(numericValue) : null;
        };
        const MaxTemp = formatTemperature(this.state.values[`${this.state.rxData["oid_temp_max"]}.val`]);
        const MinTemp = formatTemperature(this.state.values[`${this.state.rxData["oid_temp_min"]}.val`]);

        const content = <div
            ref={this.refCardContent}
            style={styles.cardContent}
        >


            <Grid
                container
                spacing={0.5}
                sx={{ alignItems: "center", justifyContent: "center" }}
            >
                {(dayName !== null && dayName !== undefined) || (date !== null && date !== undefined) ? (
                    <Grid size={12}>
                        <div>
                            {dayName !== null && dayName !== undefined ? <p>{dayName}</p> : null}
                            {date !== null && date !== undefined ? <p>{date}</p> : null}
                        </div>
                    </Grid>
                ) : null}
                {src_icon_weather !== null ? (
                    <Grid size={6}>
                        <div>
                            <img src={src_icon_weather} alt={src_icon_weather_name}></img>
                        </div>
                    </Grid>
                ) : null}
                {(MaxTemp !== null || MinTemp !== null) ? (
                    <Grid size={src_icon_weather !== null ? 6 : 12}>
                        <div style={{ fontSize: "small" }}>
                            {MaxTemp !== null ? <p>{Generic.t("max")} {MaxTemp} °C</p> : null}
                            {MinTemp !== null ? <p>{Generic.t("min")} {MinTemp} °C</p> : null}
                        </div>
                    </Grid>
                ) : null}

                {this.state.values[`${this.state.rxData["oid_symbol_description"]}.val`] != null ? (
                    <Grid size={12}>
                        <div>
                            <p>{this.state.values[`${this.state.rxData["oid_symbol_description"]}.val`]}</p>
                        </div>
                    </Grid>
                ) : null}

                {(windValue != null || windGustValue != null) ? (
                    src_icon_wind != null ? (
                        <div>
                            <Grid size={6}>
                                <div>
                                    <img src={src_icon_wind} alt={src_icon_wind_name}></img>
                                </div>
                            </Grid>
                            <Grid size={6}>
                                <div style={{ fontSize: "small" }}>
                                    {windValue != null ? <p>{Generic.t("Wind")} {windValue} km/h</p> : null}
                                    {windGustValue != null ? <p>{Generic.t("WindGusts")} {windGustValue} km/h</p> : null}
                                </div>
                            </Grid>
                        </div>
                    ) : (
                        <Grid size={12}>
                            <div style={{ fontSize: "small" }}>
                                {windValue != null ? <p>{Generic.t("Wind")} {windValue} km/h</p> : null}
                                {windGustValue != null ? <p>{Generic.t("WindGusts")} {windGustValue} km/h</p> : null}
                            </div>
                        </Grid>
                    )
                ) : null}

                {sunduration !== null ? (
                    <Grid size={12}>
                        <div style={{ fontSize: "small" }}>
                            <p>{Generic.t("sun")} {sunduration} h</p>
                        </div>
                    </Grid>
                ) : null}



                {/* Ergänzung: Sonnen- und Mondzeiten anzeigen, nur wenn Werte vorhanden */}
                {
                    (sun_in != null || sun_out != null || moon_in != null || moon_out != null || moon_illumination != null) ? (
                        <Grid size={12} style={{ fontSize: "small" }}>
                            <div style={{ display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
                                {
                                    (sun_in != null || sun_out != null) ? (
                                        <div style={{ textAlign: "left", minWidth: "150px" }}>
                                            {sun_in != null ? <p style={{ margin: 0 }}>🌅 {Generic.t("sunrise")} {sun_in}</p> : null}
                                            {sun_out != null ? <p style={{ margin: 0 }}>🌇 {Generic.t("sunset")} {sun_out}</p> : null}
                                        </div>
                                    ) : null
                                }
                                {
                                    (moon_in != null || moon_out != null || moon_illumination != null) ? (
                                        <div style={{ textAlign: "left", minWidth: "150px" }}>
                                            {moon_in != null ? <p style={{ margin: 0 }}>🌙 {Generic.t("moonrise")} {moon_in}</p> : null}
                                            {moon_out != null ? <p style={{ margin: 0 }}>🌘 {Generic.t("moonset")} {moon_out}</p> : null}
                                            {moon_illumination != null ? <p style={{ margin: 0 }}>🔆 {Generic.t("moonIllumination")} {moon_illumination}{typeof moon_illumination === "number" ? " %" : ""}</p> : null}
                                        </div>
                                    ) : null
                                }
                            </div>
                        </Grid>
                    ) : null
                }
                {
                    src_icon_moon != null ? (

                        <Grid size={12}>
                            <div>
                                <img src={src_icon_moon} alt={src_icon_moon_name}></img>
                            </div>
                        </Grid>


                    ) : (null)
                }

            </Grid>

        </div>;

        if (this.state.rxData.noCard || props.widget.usedInWidget) {
            console.log("nur content");
            return content;
        }

        console.log("weatherday widget: wrap content");

        console.log("weatherday widget: 11nur so so soo");

        return this.wrapContent(content, null, { textAlign: "center" });
    }
}

