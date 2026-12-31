package com.bhagesh.signal.service;

import com.bhagesh.signal.model.Alert;
import com.bhagesh.signal.model.Conditions;

import java.util.List;

/**
 * Tiny JSON writer. The backend has zero external dependencies on purpose:
 * it compiles with plain javac, so every line is explainable in an interview.
 */
public final class Json {
    private Json() {}

    public static String esc(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }

    public static String alert(Alert a) {
        return "{"
                + "\"id\":" + a.id()
                + ",\"severity\":\"" + esc(a.severity()) + "\""
                + ",\"type\":\"" + esc(a.type()) + "\""
                + ",\"area\":\"" + esc(a.area()) + "\""
                + ",\"message\":{\"en\":\"" + esc(a.messageEn())
                + "\",\"te\":\"" + esc(a.messageTe())
                + "\",\"hi\":\"" + esc(a.messageHi()) + "\"}"
                + ",\"action\":\"" + esc(a.action()) + "\""
                + ",\"role\":\"" + esc(a.role()) + "\""
                + ",\"x\":" + a.x() + ",\"y\":" + a.y()
                + ",\"issuedMinutesAgo\":" + a.issuedMinutesAgo()
                + "}";
    }

    public static String alerts(List<Alert> alerts) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < alerts.size(); i++) {
            if (i > 0) sb.append(',');
            sb.append(alert(alerts.get(i)));
        }
        return sb.append(']').toString();
    }

    public static String conditions(Conditions c) {
        return "{\"source\":\"" + esc(c.source()) + "\""
                + ",\"temp\":" + c.temp()
                + ",\"wind\":" + c.wind()
                + ",\"rain\":" + c.rain()
                + ",\"aqi\":" + (c.aqi() == null ? "null" : c.aqi())
                + "}";
    }

    public static String stringList(List<String> items) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < items.size(); i++) {
            if (i > 0) sb.append(',');
            sb.append('"').append(esc(items.get(i))).append('"');
        }
        return sb.append(']').toString();
    }

    public static String error(String message) {
        return "{\"error\":\"" + esc(message) + "\"}";
    }
}
