package com.bhagesh.signal.model;

/** One emergency alert. Messages are kept in English, Telugu and Hindi. */
public record Alert(
        int id,
        String severity,          // high | medium | low
        String type,              // Flood | Air quality | Space weather
        String area,
        String messageEn,
        String messageTe,
        String messageHi,
        String action,            // the one clear thing to do now
        String role,              // resident | coordinator
        double x,
        double y,
        int issuedMinutesAgo) {

    /** Lower number = shown first. */
    public int severityRank() {
        return switch (severity) {
            case "high" -> 0;
            case "medium" -> 1;
            default -> 2;
        };
    }
}
