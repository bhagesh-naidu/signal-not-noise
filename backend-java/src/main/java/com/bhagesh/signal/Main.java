package com.bhagesh.signal;

import com.bhagesh.signal.controller.ApiController;
import com.sun.net.httpserver.HttpServer;

import java.net.InetSocketAddress;
import java.util.concurrent.Executors;

/** Starts the Signal Not Noise Java backend. Port from $PORT, default 8080. */
public class Main {
    public static void main(String[] args) throws Exception {
        int port = Integer.parseInt(System.getenv().getOrDefault("PORT", "8080"));
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/api", new ApiController());
        server.setExecutor(Executors.newFixedThreadPool(4));
        server.start();
        System.out.println("Signal Not Noise Java backend on http://localhost:" + port + "/api/health");
    }
}
