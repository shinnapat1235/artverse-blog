import { useState } from "react";

function ImagePreview({ className = "", imageUrl, label }) {
  const [failedUrl, setFailedUrl] = useState("");
  const cleanUrl = imageUrl.trim();

  if (!cleanUrl) {
    return (
      <div className={`image-preview ${className} is-empty`}>
        No image URL
      </div>
    );
  }

  if (failedUrl === cleanUrl) {
    return (
      <div className={`image-preview ${className} is-error`}>
        Image failed to load
      </div>
    );
  }

  return (
    <a
      className={`image-preview ${className}`}
      href={cleanUrl}
      target="_blank"
      rel="noreferrer"
      title="Open image in new tab"
    >
      <img src={cleanUrl} alt={label} onError={() => setFailedUrl(cleanUrl)} />
    </a>
  );
}

export default ImagePreview;
