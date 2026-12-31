package com.bhagesh.signal.model;

/** Weather + air-quality snapshot. source says whether it is live or fallback. */
public record Conditions(String source, double temp, double wind, double rain, Integer aqi) {

    public static Conditions fallback() {
        return new Conditions("Fallback mock data (Java backend)", 31, 14, 2, 118);
    }
}
