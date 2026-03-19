async function updateCrowdCount(delta) {
  if (typeof window.CROWD_EVENT_ID === "undefined") {
    return;
  }

  try {
    const response = await fetch(
      `/api/events/${window.CROWD_EVENT_ID}/update_count`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ delta }),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to update count");
    }

    const data = await response.json();
    applyEventState(data);
  } catch (err) {
    console.error(err);
  }
}

async function refreshEventState() {
  if (typeof window.CROWD_EVENT_ID === "undefined") {
    return;
  }

  try {
    const response = await fetch(`/api/events/${window.CROWD_EVENT_ID}`);
    if (!response.ok) {
      throw new Error("Failed to fetch event");
    }
    const data = await response.json();
    applyEventState(data);
  } catch (err) {
    console.error(err);
  }
}

function applyEventState(event) {
  const countEl = document.getElementById("current-count");
  const percentEl = document.getElementById("occupancy-percent");
  const barEl = document.getElementById("occupancy-bar");
  const statusChip = document.getElementById("status-chip");
  const statusLabel = document.getElementById("status-label");
  const statusMessage = document.getElementById("status-message");

  if (!countEl || !percentEl || !barEl || !statusChip) {
    return;
  }

  countEl.textContent = event.current_count;
  percentEl.textContent = event.occupancy_percent;
  barEl.style.width = `${event.occupancy_percent}%`;

  // Reset status classes
  barEl.classList.remove("status-normal", "status-warning", "status-critical");
  statusChip.classList.remove(
    "status-normal",
    "status-warning",
    "status-critical"
  );

  const status = event.status || "normal";
  barEl.classList.add(`status-${status}`);
  statusChip.classList.add(`status-${status}`);

  if (statusLabel) {
    statusLabel.textContent = status.charAt(0).toUpperCase() + status.slice(1);
  }
  if (statusMessage && event.status_message) {
    statusMessage.textContent = event.status_message;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const entryBtn = document.getElementById("btn-entry");
  const exitBtn = document.getElementById("btn-exit");

  if (entryBtn) {
    entryBtn.addEventListener("click", () => updateCrowdCount(1));
  }
  if (exitBtn) {
    exitBtn.addEventListener("click", () => updateCrowdCount(-1));
  }

  if (typeof window.CROWD_EVENT_ID !== "undefined") {
    // Periodically refresh in case multiple gates are updating at once
    setInterval(refreshEventState, 4000);
  }
});


// QR Code Scanner (html5-qrcode)
function startScanner(scanType = "entry") {
  const resultEl = document.getElementById("scan-result");
  const readerDiv = document.getElementById("reader");
  const noticeEl = document.getElementById("mobile-security-notice");
  
  if (!readerDiv) {
    console.error("Scanner reader div not found");
    return;
  }

  // Check for secure context (HTTPS/localhost)
  if (!window.isSecureContext && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") {
    if (noticeEl) {
      noticeEl.classList.remove("d-none");
    }
    if (resultEl) {
      resultEl.innerHTML = '<span class="text-danger">Mobile camera requires HTTPS.</span>';
    }
    return;
  } else if (noticeEl) {
    noticeEl.classList.add("d-none");
  }

  // Clear previous instance if any
  const config = {
    fps: 15, // Faster for mobile
    qrbox: (viewfinderWidth, viewfinderHeight) => {
      // Responsive qrbox for mobile
      const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
      const boxSize = Math.floor(minEdge * 0.7);
      return { width: boxSize, height: boxSize };
    },
    aspectRatio: 1.0, // Square aspect ratio is better for QR
    videoConstraints: {
      facingMode: "environment" // Force back camera on mobile
    }
  };

  let html5QrcodeScanner = new Html5QrcodeScanner("reader", config, /* verbose= */ false);

  function onScanSuccess(decodedText, decodedResult) {
    if (resultEl) {
      resultEl.innerHTML = '<span class="text-info">Verifying...</span>';
    }

    fetch("/verify_qr", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ qr_data: decodedText, scan_type: scanType }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (resultEl) {
          const isSuccess = data.status === "ok";
          resultEl.innerHTML = `<span class="${isSuccess ? 'text-success' : 'text-danger'}">${data.message || 'Scanned'}</span>`;
        }
      })
      .catch((err) => {
        console.error("QR verify error", err);
        if (resultEl) {
          resultEl.innerHTML = '<span class="text-danger">Error verifying QR code.</span>';
        }
      })
      .finally(() => {
        // Stop scanner after a successful (or attempted) verification
        setTimeout(() => {
          html5QrcodeScanner.clear().catch(e => console.error(e));
        }, 3000);
      });
  }

  html5QrcodeScanner.render(onScanSuccess);
}


