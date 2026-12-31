package com.bhagesh.signal.service;

import com.bhagesh.signal.model.Alert;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/**
 * Alert business logic: seed data, severity sorting, role/severity filtering
 * and responder checklists. Same rules as the React frontend, now owned by
 * the Java backend so the frontend is a thin client.
 */
public class AlertService {

    private final List<Alert> alerts = List.of(
            new Alert(1, "high", "Flood", "Ongole",
                    "Water is rising near low roads. Move to higher ground.",
                    "తక్కువ రోడ్ల దగ్గర నీరు పెరుగుతోంది. ఎత్తైన ప్రదేశానికి వెళ్లండి.",
                    "निचली सड़कों के पास पानी बढ़ रहा है। ऊंची जगह जाएं।",
                    "Avoid underpasses. Carry medicines and phone charger.",
                    "resident", 0.62, 0.72, 0),
            new Alert(2, "medium", "Air quality", "Vijayawada",
                    "Air quality is poor. Wear a mask outside.",
                    "గాలి నాణ్యత తక్కువగా ఉంది. బయట మాస్క్ ధరించండి.",
                    "हवा की गुणवत्ता खराब है। बाहर मास्क पहनें।",
                    "Keep windows closed if breathing feels hard.",
                    "resident", 0.45, 0.45, 35),
            new Alert(3, "low", "Space weather", "Orbit watch",
                    "Solar activity may affect GPS for a short time.",
                    "సౌర కార్యాచరణ కొంతసేపు GPSను ప్రభావితం చేయవచ్చు.",
                    "सौर गतिविधि कुछ समय के लिए GPS प्रभावित कर सकती है।",
                    "Download maps before travel.",
                    "coordinator", 0.78, 0.20, 90));

    /** All alerts, most severe first. Coordinator sees every role. */
    public List<Alert> list(String role, String severity) {
        return alerts.stream()
                .filter(a -> role == null || role.isBlank()
                        || "coordinator".equals(role) || a.role().equals(role))
                .filter(a -> severity == null || severity.isBlank()
                        || a.severity().equalsIgnoreCase(severity))
                .sorted(Comparator.comparingInt(Alert::severityRank)
                        .thenComparingInt(Alert::issuedMinutesAgo))
                .toList();
    }

    public Optional<Alert> byId(int id) {
        return alerts.stream().filter(a -> a.id() == id).findFirst();
    }

    /** Responder checklist generated from the alert type. */
    public List<String> checklist(String type) {
        List<String> items = new ArrayList<>(switch (type == null ? "" : type) {
            case "Flood" -> List.of(
                    "Mark low roads / underpasses closed",
                    "Open higher-ground shelter",
                    "Check medicines + drinking water");
            case "Air quality" -> List.of(
                    "Advise masks for sensitive people",
                    "Check school outdoor activity",
                    "Re-check AQI in 2 hours");
            case "Space weather" -> List.of(
                    "Warn GPS-dependent teams",
                    "Switch to offline maps",
                    "Monitor signal recovery");
            default -> List.of();
        });
        items.addAll(List.of(
                "Confirm source is official",
                "Check who is affected",
                "Send plain-language update",
                "Log time and decision"));
        return items;
    }
}
