import { useState } from 'react'
import './App.css'

async function query(data) {
  const token = import.meta.env.VITE_HF_TOKEN;
  const response = await fetch(
    "https://router.huggingface.co/nscale/v1/images/generations",
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      method: "POST",
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    let errorMessage = response.statusText;
    try {
      const parsed = JSON.parse(errorText);
      errorMessage = parsed.error || JSON.stringify(parsed);
    } catch(e) {
      errorMessage = errorText || response.statusText;
    }
    throw new Error(`API Error ${response.status}: ${errorMessage}`);
  }
  
  const contentType = response.headers.get("content-type");
  
  // If the API returns JSON (OpenAI-compatible format)
  if (contentType && contentType.includes("application/json")) {
    const json = await response.json();
    if (json.data && json.data.length > 0) {
      const imgData = json.data[0];
      if (imgData.url) return imgData.url;
      if (imgData.b64_json) return `data:image/jpeg;base64,${imgData.b64_json}`;
    }
    throw new Error("Invalid JSON response: Missing image data");
  }
  
  // If the API returns raw image bytes
  const blob = await response.blob();
  return URL.createObjectURL(blob);
}

function App() {
  const [prompt, setPrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [imageUrl, setImageUrl] = useState(null)
  const [error, setError] = useState(null)

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true)
    setImageUrl(null)
    setError(null)
    
    try {
      const resultImageUrl = await query({ 
        model: "stabilityai/stable-diffusion-xl-base-1.0",
        prompt: prompt 
      });
      setImageUrl(resultImageUrl);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to generate image.");
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <main className="app-main">
      <header className="hero-header">
        <div className="hero-badge">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
          Pro Max Designer
        </div>
        <h1>Imagine It</h1>
        <p>Transform your words into breathtaking digital art using next-generation AI models.</p>
      </header>

      <div className="generator-section">
        <section className="input-container">
          <div className="input-wrapper">
            <textarea 
              className="prompt-input"
              placeholder="Describe your vision in detail... e.g. 'A stunning cyberpunk city skyline at night with neon lights and flying cars'"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isGenerating}
            />
          </div>
          
          <button 
            className="generate-btn" 
            onClick={handleGenerate}
            disabled={!prompt.trim() || isGenerating}
          >
            {isGenerating ? (
              <>
                <div className="spinner"></div>
                Synthesizing...
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z"/><path d="m14 7 3 3"/><path d="M5 6v4"/><path d="M19 14v4"/><path d="M10 2v2"/><path d="M7 8H3"/><path d="M21 16h-4"/><path d="M11 3H9"/>
                </svg>
                Generate Artwork
              </>
            )}
          </button>
          
          {error && (
            <div className="error-message">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <span>{error}</span>
            </div>
          )}
        </section>

        <figure className="preview-container">
          {isGenerating && (
            <>
              <div className="shimmer"></div>
              <div className="loading-text">Rendering pixels...</div>
            </>
          )}
          
          {!isGenerating && !imageUrl && (
            <div className="empty-state">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
              </svg>
              <p>Your masterpiece will appear here</p>
            </div>
          )}

          {!isGenerating && imageUrl && (
            <img 
              src={imageUrl} 
              alt={prompt} 
              className="result-image" 
            />
          )}
        </figure>
      </div>
    </main>
  )
}

export default App
