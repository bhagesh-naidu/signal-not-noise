package com.bhagesh.signal.controller;

import com.bhagesh.signal.model.Alert;
import com.bhagesh.signal.service.AlertService;
import com.bhagesh.signal.service.Json;
import com.bhagesh.signal.service.WeatherService;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;

import java.io.IOException;
import java.io.OutputStream;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/**
 * REST routing on the JDK built-in HTTP server (no framework needed).
 *   GET /api/health
 *   GET /api/alerts?role=resident|coordinator&severity=high|medium|low
 *   GET /api/alerts/{id}
 *   GET /api/conditions?lat=16.5&lon=80.6
 *   GET /api/checklist?type=Flood
 */
public class ApiController implements HttpHandler {

    private final AlertService alerts = new AlertService();
    private final WeatherService weather = new WeatherService();

    @Override
    public void handle(HttpExchange ex) throws IOException {
        try {
            if ("OPTIONS".equals(ex.getRequestMethod())) {
                send(ex, 204, "");
                return;
            }
            if (!"GET".equals(ex.getRequestMethod())) {
                send(ex, 405, Json.error("Only GET is supported"));
                return;
            }
            String path = ex.getRequestURI().getPath();
            Map<String, String> q = query(ex.getRequestURI().getRawQuery());

            if (path.equals("/api/health")) {
                send(ex, 200, "{\"status\":\"ok\",\"service\":\"signal-not-noise-java\"}");
            } else if (path.equals("/api/alerts")) {
                send(ex, 200, Json.alerts(alerts.list(q.get("role"), q.get("severity"))));
            } else if (path.startsWith("/api/alerts/")) {
                handleAlertById(ex, path.substring("/api/alerts/".length()));
            } else if (path.equals("/api/conditions")) {
                double lat = parseDouble(q.get("lat"), 16.5);
                double lon = parseDouble(q.get("lon"), 80.6);
                send(ex, 200, Json.conditions(weather.conditions(lat, lon)));
            } else if (path.equals("/api/checklist")) {
                String type = q.getOrDefault("type", "");
                send(ex, 200, "{\"type\":\"" + Json.esc(type) + "\",\"items\":"
                        + Json.stringList(alerts.checklist(type)) + "}");
            } else {
                send(ex, 404, Json.error("Not found: " + path));
            }
        } catch (Exception e) {
            send(ex, 500, Json.error("Server error: " + e.getMessage()));
        }
    }

    private void handleAlertById(HttpExchange ex, String idText) throws IOException {
        try {
            Optional<Alert> alert = alerts.byId(Integer.parseInt(idText));
            if (alert.isPresent()) {
                send(ex, 200, Json.alert(alert.get()));
            } else {
                send(ex, 404, Json.error("No alert with id " + idText));
            }
        } catch (NumberFormatException e) {
            send(ex, 400, Json.error("Alert id must be a number"));
        }
    }

    private void send(HttpExchange ex, int status, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        // React dev server runs on a different port, so allow cross-origin GET.
        ex.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        ex.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, OPTIONS");
        ex.sendResponseHeaders(status, bytes.length == 0 ? -1 : bytes.length);
        if (bytes.length > 0) {
            try (OutputStream out = ex.getResponseBody()) {
                out.write(bytes);
            }
        }
    }

    static Map<String, String> query(String raw) {
        Map<String, String> map = new HashMap<>();
        if (raw == null || raw.isBlank()) return map;
        for (String pair : raw.split("&")) {
            int eq = pair.indexOf('=');
            if (eq > 0) {
                map.put(URLDecoder.decode(pair.substring(0, eq), StandardCharsets.UTF_8),
                        URLDecoder.decode(pair.substring(eq + 1), StandardCharsets.UTF_8));
            }
        }
        return map;
    }

    private double parseDouble(String value, double fallback) {
        try {
            return value == null ? fallback : Double.parseDouble(value);
        } catch (NumberFormatException e) {
            return fallback;
        }
    }
}
