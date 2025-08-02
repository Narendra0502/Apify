const express = require("express");
const cors = require("cors");
const { ApifyClient } = require("apify-client");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Get user's actors using ApifyClient
app.post("/api/actors", async (req, res) => {
  try {
    const { apiKey } = req.body;

    if (!apiKey) {
      return res.status(400).json({ error: "API key is required" });
    }

    const client = new ApifyClient({ token: apiKey });
    const actors = await client.actors().list();

    res.json({ data: actors });
  } catch (error) {
    console.error("Error fetching actors:", error.message);
    if (error.message.includes("401")) {
      res
        .status(401)
        .json({ error: "Invalid API key. Please check your Apify API key." });
    } else {
      res.status(500).json({ error: "Failed to fetch actors" });
    }
  }
});

// Get actor schema using ApifyClient
app.post("/api/actor-schema", async (req, res) => {
  try {
    const { apiKey, actorId } = req.body;

    if (!apiKey || !actorId) {
      return res
        .status(400)
        .json({ error: "API key and actor ID are required" });
    }

    const client = new ApifyClient({ token: apiKey });
    const actor = await client.actor(actorId).get();

    res.json({ data: actor });
  } catch (error) {
    console.error("Error fetching actor schema:", error.message);
    res.status(500).json({ error: "Failed to fetch actor schema" });
  }
});


// Run actor using ApifyClient with dynamic input
app.post("/api/run-actor", async (req, res) => {
  const { apiKey, actorId, input } = req.body;
  console.log("Running actor:", actorId);
  console.log("Input received:", JSON.stringify(input, null, 2));

  if (!apiKey || !actorId) {
    return res.status(400).json({ error: "API key and actor ID are required" });
  }

  if (!input?.startUrls?.[0]?.url) {
    return res.status(400).json({ error: "Start URL is required" });
  }

  try {
    const client = new ApifyClient({ token: apiKey });

    // Extract URL from input structure and create actor input
    const userUrl = input.startUrls[0].url;
    const actorInput = {
      startUrls: [{ url: userUrl }],
      injectJQuery: true, 
      pageFunction: async function pageFunction(context) {
        const { $, request } = context;
        let title = "";
        let h1 = "";
        if (typeof $ === "function") {
          title = $("title").text();
          h1 = $("h1").first().text();
        } else if (typeof document !== "undefined") {
          title = document.title;
          const el = document.querySelector("h1");
          h1 = el ? el.textContent : "";
        }
        return { title, h1, url: request.url };
      }.toString(),
    };

    console.log("Running with input:", JSON.stringify(actorInput, null, 2));

    const { defaultDatasetId } = await client.actor(actorId).call(actorInput);
    console.log("Actor completed, dataset ID:", defaultDatasetId);

    const { items } = await client.dataset(defaultDatasetId).listItems();
    console.log(`Retrieved ${items.length} items from dataset`);

    return res.json({
      status: "SUCCEEDED",
      datasetId: defaultDatasetId,
      itemCount: items.length,
      results: items,
    });
  } catch (err) {
    console.error("Error running actor:", err.message);
    return res.status(500).json({
      error: "Failed to run actor",
      details: err.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
