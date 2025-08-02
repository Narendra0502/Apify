"use client";

import { useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:5000/api";

export default function Home() {
  const [apiKey, setApiKey] = useState("");
  const [actors, setActors] = useState([]);
  const [selectedActor, setSelectedActor] = useState(null);
  const [actorSchema, setActorSchema] = useState(null);
  const [inputValues, setInputValues] = useState({});
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchActors = async () => {
    if (!apiKey.trim()) {
      setError("Please enter your Apify API key");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await axios.post(`${API_BASE}/actors`, { apiKey });
      const actorsList = response.data.data.items || [];
      setActors(actorsList);

      if (actorsList.length === 0) {
        setError("No actors found in your account.");
      }
    } catch (err) {
      setError(err.response?.data?.error || "Failed to fetch actors");
    } finally {
      setLoading(false);
    }
  };

  const selectActor = async (actor) => {
    setSelectedActor(actor);
    setActorSchema(null);
    setInputValues({});
    setResults(null);
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(`${API_BASE}/actor-schema`, {
        apiKey,
        actorId: actor.id,
      });
      setActorSchema(response.data.data);

      // Set default values for Cheerio Scraper
      const defaultValues = {
        startUrls: [{ url: "https://www.indibus.net/" }],
        pageFunction: `async function pageFunction(context) {
    const { $ } = context;
    return {
      title: $('title').text(),
      h1: $('h1').first().text()
    };
  }`,
      };
      setInputValues(defaultValues);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to fetch actor schema");
    } finally {
      setLoading(false);
    }
  };

  const runActor = async () => {
    if (!selectedActor) return;

    setLoading(true);
    setError("");
    setResults(null);

    try {
      const response = await axios.post(`${API_BASE}/run-actor`, {
        apiKey,
        actorId: selectedActor.id,
        input: inputValues,
      });

      if (response.data.status === "SUCCEEDED") {
        setResults({
          ...response.data,
          timestamp: new Date().toISOString(),
        });
      } else {
        setError(`Actor run failed: ${response.data.error || "Unknown error"}`);
      }
    } catch (err) {
      setError(err.response?.data?.error || "Failed to run actor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="header">
        <h1>🕷️ Apify Integration App</h1>
        <p>Run your Apify actors with dynamic configuration</p>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="card main-card">
        <div className="form-group">
          <label>🔑 Apify API Key</label>
          <div className="input-wrapper">
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your Apify API key"
              className="api-key-input"
            />
          </div>
        </div>

        <button
          className="btn primary-btn"
          onClick={fetchActors}
          disabled={loading || !apiKey}
        >
          {loading ? (
            <>
              <span className="loading-spinner"></span>
              Loading...
            </>
          ) : (
            <>
              <span className="btn-icon">📋</span>
              Load My Actors
            </>
          )}
        </button>
      </div>

      {actors.length > 0 && (
        <div className="card">
          <h2>🎭 Select an Actor</h2>
          <div className="actor-grid">
            {actors.map((actor) => (
              <div
                key={actor.id}
                className={`actor-card ${
                  selectedActor?.id === actor.id ? "selected" : ""
                }`}
                onClick={() => selectActor(actor)}
              >
                <h3>{actor.name}</h3>
                <p>{actor.description || "No description available"}</p>
                <div className="actor-id">{actor.id}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {actors.length === 0 && !loading && apiKey && (
        <div className="card">
          <h2>No Actors Found</h2>
          <p>
            No actors found in your account. Please create actors in the Apify
            Console or check your API key.
          </p>
        </div>
      )}

      {selectedActor && (
        <div className="card config-card">
          <h2>⚙️ Configure {selectedActor.name}</h2>

          <div className="form-group">
            <label>🌐 Start URL</label>
            <input
              type="url"
              value={
                Array.isArray(inputValues.startUrls)
                  ? inputValues.startUrls[0]?.url || ""
                  : ""
              }
              onChange={(e) =>
                setInputValues((prev) => ({
                  ...prev,
                  startUrls: [{ url: e.target.value }],
                }))
              }
              placeholder="https://example.com"
              className="url-input"
            />
            <p className="field-help">Enter the URL you want to scrape</p>
          </div>

          <button
            className="btn primary-btn"
            onClick={runActor}
            disabled={loading || !inputValues.startUrls?.[0]?.url}
          >
            {loading ? (
              <>
                <span className="loading-spinner"></span>
                Running...
              </>
            ) : (
              <>
                <span className="btn-icon">🚀</span>
                Run Actor
              </>
            )}
          </button>
        </div>
      )}

      {results && (
        <div className="card results-card">
          <div className="results-header">
            <h2>📊 Scraping Results</h2>
            <div className="results-meta">
              <span className="item-count">
                {results.itemCount} items found
              </span>
              <span className="timestamp">
                {new Date(results.timestamp).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="results-content">
            {results.results && results.results.length > 0 ? (
              results.results.map((item, index) => (
                <div key={index} className="scraped-item">
                  <div className="item-header">
                    <h3>🌐 Page Information</h3>
                    <div className="status-badges">
                      <span
                        className={`status-badge ${
                          item["#error"] ? "error" : "success"
                        }`}
                      >
                        {item["#error"] ? "❌ Error" : "✅ Success"}
                      </span>
                      <span className="status-code">
                        {item["#debug"]?.statusCode || "N/A"}
                      </span>
                    </div>
                  </div>

                  <div className="item-content">
                    <div className="main-data">
                      <div className="data-field">
                        <div className="field-label">📄 Page Title</div>
                        <div className="field-value title-value">
                          {item.title || "No title found"}
                        </div>
                      </div>

                      <div className="data-field">
                        <div className="field-label">📝 Main Heading (H1)</div>
                        <div className="field-value h1-value">
                          {item.h1 || "No H1 found"}
                        </div>
                      </div>
                    </div>

                    {item["#debug"] && (
                      <div className="debug-info">
                        <div className="debug-header">
                          <span>🔍 Request Details</span>
                        </div>
                        <div className="debug-grid">
                          <div className="debug-item">
                            <span className="debug-label">URL:</span>
                            <a
                              href={item["#debug"].url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="debug-url"
                            >
                              {item["#debug"].url}
                            </a>
                          </div>
                          <div className="debug-item">
                            <span className="debug-label">Method:</span>
                            <span className="debug-value">
                              {item["#debug"].method}
                            </span>
                          </div>
                          <div className="debug-item">
                            <span className="debug-label">Status:</span>
                            <span className="debug-value">
                              {item["#debug"].statusCode}
                            </span>
                          </div>
                          <div className="debug-item">
                            <span className="debug-label">Retries:</span>
                            <span className="debug-value">
                              {item["#debug"].retryCount}
                            </span>
                          </div>
                          <div className="debug-item">
                            <span className="debug-label">Request ID:</span>
                            <code className="request-id">
                              {item["#debug"].requestId}
                            </code>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="no-results">
                <div className="no-results-icon">📄</div>
                <h3>No Data Found</h3>
                <p>The scraper couldn't extract any data.</p>
              </div>
            )}
          </div>

          <details className="raw-json">
            <summary>🔧 View Raw JSON Response</summary>
            <pre>{JSON.stringify(results, null, 2)}</pre>
          </details>
        </div>
      )}
    </div>
  );
}
