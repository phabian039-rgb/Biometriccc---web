// Helper function to convert base64 to Uint8Array
function base64ToUint8Array(base64) {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const base64Safe = (base64 + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64Safe);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

// ------------------ Register Fingerprint ------------------
document.getElementById("registerBtn").addEventListener("click", async () => {
  const userId = document.getElementById("studentName").value.trim();
  if (!userId) {
    document.getElementById("msg").innerText = "Enter your name first!";
    return;
  }

  try {
    const res = await fetch("/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId })
    });

    const options = await res.json();

    // Convert challenge & user.id from base64 to Uint8Array
    options.publicKey.challenge = base64ToUint8Array(options.publicKey.challenge);
    options.publicKey.user.id = base64ToUint8Array(options.publicKey.user.id);

    await navigator.credentials.create(options);

    document.getElementById("msg").innerText = "Fingerprint registered successfully! ✅";
  } catch (err) {
    console.error(err);
    document.getElementById("msg").innerText = "Registration failed. See console.";
  }
});

// ------------------ Scan / Verify Attendance ------------------
document.getElementById("scanBtn").addEventListener("click", async () => {
  const student = document.getElementById("studentName").value.trim();
  if (!student) {
    document.getElementById("msg").innerText = "Enter your name first!";
    return;
  }

  try {
    document.getElementById("msg").innerText = "Scanning fingerprint...";

    // WebAuthn GET for verification (dummy challenge for demo)
    await navigator.credentials.get({
      publicKey: {
        challenge: new Uint8Array([1, 2, 3, 4]), // Mock challenge
        allowCredentials: [], // optional, can be filled if storing creds
        timeout: 60000,
      }
    });

    // Send attendance to server
    const res = await fetch("/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ student })
    });

    const data = await res.json();
    document.getElementById("msg").innerText = data.message + " ✅";
  } catch (err) {
    console.error(err);
    document.getElementById("msg").innerText = "Scan failed. See console.";
  }
});

