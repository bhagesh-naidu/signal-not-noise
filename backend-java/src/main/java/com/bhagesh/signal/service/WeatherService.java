package com.bhagesh.signal.service;

import com.bhagesh.signal.model.Conditions;

import java.net.Authenticator;
import java.net.InetSocketAddress;
import java.net.PasswordAuthentication;
import java.net.ProxySelector;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Live weather + AQI from Open-Meteo (no API key). Any network or parse
 * failure returns labelled fallback data instead of an error, so the
 * console always shows something honest.
 */
public class WeatherService {

    private final HttpClient client = buildClient();

    /** Honours $https_proxy when present (some networks require a proxy). */
    private static HttpClient buildClient() {
        HttpClient.Builder builder = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(4));
        String proxy = System.getenv("https_proxy");
        if (proxy == null) proxy = System.getenv("HTTPS_PROXY");
        if (proxy != null && !proxy.isBlank()) {
            try {
                URI uri = URI.create(proxy);
                builder.proxy(ProxySelector.of(
                        new InetSocketAddress(uri.getHost(), uri.getPort())));
                if (uri.getUserInfo() != null) {
                    // Allow Basic proxy auth over HTTPS CONNECT tunnels.
                    System.setProperty("jdk.http.auth.tunneling.disabledSchemes", "");
                    String decoded = java.net.URLDecoder.decode(
                            uri.getUserInfo(), java.nio.charset.StandardCharsets.UTF_8);
                    String[] parts = decoded.split(":", 2);
                    builder.authenticator(new Authenticator() {
                        @Override
                        protected PasswordAuthentication getPasswordAuthentication() {
                            return new PasswordAuthentication(parts[0],
                                    parts.length > 1 ? parts[1].toCharArray() : new char[0]);
                        }
                    });
                }
            } catch (Exception ignored) {
                // Bad proxy value: fall through to a direct connection.
            }
        }
        return builder.build();
    }

    public Conditions conditions(double lat, double lon) {
        try {
            String weather = get("https://api.open-meteo.com/v1/forecast?latitude=" + lat
                    + "&longitude=" + lon
                    + "&current=temperature_2m,wind_speed_10m,precipitation");
            String air = get("https://air-quality-api.open-meteo.com/v1/air-quality?latitude=" + lat
                    + "&longitude=" + lon + "&current=us_aqi");
            Double temp = numberAfter(weather, "\"temperature_2m\":");
            Double wind = numberAfter(weather, "\"wind_speed_10m\":");
            Double rain = numberAfter(weather, "\"precipitation\":");
            Double aqi = numberAfter(air, "\"us_aqi\":");
            if (temp == null || wind == null || rain == null) {
                return Conditions.fallback();
            }
            return new Conditions("Live Open-Meteo via Java backend",
                    temp, wind, rain, aqi == null ? null : aqi.intValue());
        } catch (Exception e) {
            if (System.getenv("SIGNAL_DEBUG") != null) {
                System.err.println("Weather fetch failed, using fallback: " + e);
            }
            return Conditions.fallback();
        }
    }

    private String get(String url) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(URI.create(url))
                .timeout(Duration.ofSeconds(5))
                .GET()
                .build();
        HttpResponse<String> response =
                client.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200) {
            throw new IllegalStateException("Open-Meteo HTTP " + response.statusCode());
        }
        return response.body();
    }

    /** Reads the first number after a JSON key; the "current" block comes last. */
    static Double numberAfter(String json, String key) {
        int idx = json.lastIndexOf(key);
        if (idx < 0) return null;
        Matcher m = Pattern.compile("-?\\d+(\\.\\d+)?")
                .matcher(json.substring(idx + key.length()));
        return m.find() ? Double.parseDouble(m.group()) : null;
    }
}
