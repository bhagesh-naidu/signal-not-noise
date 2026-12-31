package com.bhagesh.signal;

import com.bhagesh.signal.model.Alert;
import com.bhagesh.signal.service.AlertService;
import com.bhagesh.signal.service.Json;

import java.util.List;

/**
 * Plain-Java tests (no JUnit download needed): run via ./test.sh.
 * Exits non-zero on the first failure.
 */
public class BackendTest {
    private static int passed = 0;

    private static void check(boolean condition, String name) {
        if (!condition) throw new AssertionError("FAILED: " + name);
        passed++;
        System.out.println("ok - " + name);
    }

    public static void main(String[] args) {
        AlertService service = new AlertService();

        List<Alert> all = service.list("coordinator", null);
        check(all.size() == 3, "coordinator sees all 3 alerts");
        check(all.get(0).severity().equals("high"), "high severity sorted first");

        List<Alert> resident = service.list("resident", null);
        check(resident.size() == 2, "resident sees only resident alerts");

        check(service.list(null, "medium").size() == 1, "severity filter works");
        check(service.byId(1).map(a -> a.area().equals("Ongole")).orElse(false),
                "alert by id");
        check(service.byId(999).isEmpty(), "unknown id is empty");

        List<String> flood = service.checklist("Flood");
        check(flood.size() == 7 && flood.get(0).contains("underpasses"),
                "flood checklist = 3 type items + 4 base items");
        check(service.checklist("Unknown").size() == 4,
                "unknown type still gets base checklist");

        String json = Json.alert(all.get(0));
        check(json.contains("\"area\":\"Ongole\"") && json.contains("\"te\":"),
                "alert JSON has area and Telugu message");
        check(Json.esc("a\"b").equals("a\\\"b"), "JSON escaping works");

        System.out.println(passed + " Java tests passed");
    }
}
