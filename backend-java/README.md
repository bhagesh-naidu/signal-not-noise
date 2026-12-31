# Signal Not Noise — Java backend

REST API for the Signal Not Noise React console, written in **plain Java 21**
(JDK built-in HTTP server, zero external dependencies). Plain Java on purpose:
Bhagesh's stack is Java + Frontend, and every line here is explainable in an
interview. The layered structure (model → service → controller) mirrors Spring
Boot, so migrating later is mechanical: `ApiController` becomes
`@RestController`, services get `@Service`, `Main` becomes `@SpringBootApplication`.

## Run
```bash
./run.sh          # compiles with javac, serves on http://localhost:8080
./test.sh         # 10 plain-Java tests, exits non-zero on failure
PORT=9000 ./run.sh
```
Needs only a JDK 17+ (`java -version`). No Maven/Gradle download.

## API
| Endpoint | Returns |
|---|---|
| `GET /api/health` | `{"status":"ok",...}` |
| `GET /api/alerts?role=resident\|coordinator&severity=high\|medium\|low` | alerts, most severe first; coordinator sees all roles |
| `GET /api/alerts/{id}` | one alert, or 404 |
| `GET /api/conditions?lat=16.5&lon=80.6` | live Open-Meteo temp/wind/rain/AQI, labelled fallback data on any failure |
| `GET /api/checklist?type=Flood` | responder checklist for the alert type |

Alert JSON matches the React shape exactly (`message.en/te/hi`, `action`,
`role`, `x/y`, `issuedMinutesAgo`), and CORS is open for the Vite dev server.

## Structure
```
src/main/java/com/bhagesh/signal/
  Main.java                    server bootstrap (port from $PORT)
  model/Alert.java             record: one alert, EN/TE/HI messages
  model/Conditions.java        weather/AQI snapshot + fallback
  service/AlertService.java    seed alerts, sorting, filtering, checklists
  service/WeatherService.java  Open-Meteo via java.net.http, fallback on error
  service/Json.java            tiny JSON writer (no library needed)
  controller/ApiController.java routing, query parsing, CORS, status codes
src/test/java/.../BackendTest.java
```

## Honest status
Demo backend with seed alerts, not an official emergency service. Weather/AQI
are live when the network works; otherwise the response says so in `source`.
