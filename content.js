
(function () {

    const LICENSE_KEY = "user_q9hl5bsb";
    let blockerRunning = false;
    let lastState = null; // track previous state

    async function checkAccess() {
        try {
            console.log("🔄 Checking license...");

            const res = await fetch(`https://secure-extension-server.onrender.com/script?key=${LICENSE_KEY}`);

            if (!res.ok) {
                console.log("❌ Server error");
                handleDisable();
                return;
            }

            const data = await res.json();

            // 🔥 Kill switch
            if (data.kill) {
                console.log("🚫 Kill switch activated");
                handleDisable();
                return;
            }

            if (data.allowed) {
                console.log("✅ Access granted");

                if (lastState !== true) {
                    startBlocker();
                }

                lastState = true;

            } else {
                console.log("❌ Access denied");
                handleDisable();
            }

        } catch (err) {
            console.log("❌ Server unreachable");
            handleDisable();
        }
    }

    function handleDisable() {
        if (lastState !== false) {
            stopBlocker();
        }
        lastState = false;
    }

    function startBlocker() {
        if (blockerRunning) return;

        blockerRunning = true;

        function hideModal() {
            const elements = document.querySelectorAll(
                '[data-blocking-modal-backdrop="true"], [data-blocking-modal-overlay="true"]'
            );

            elements.forEach(el => {
                el.style.display = "none";
                el.style.visibility = "hidden";
                el.style.pointerEvents = "none";
            });

            if (document.body) {
                document.body.style.overflow = "auto";
            }
        }

        function loop() {
            if (!blockerRunning) return;
            hideModal();
            requestAnimationFrame(loop);
        }

        loop();

        const observer = new MutationObserver(() => {
            if (blockerRunning) hideModal();
        });

        observer.observe(document.documentElement, {
            childList: true,
            subtree: true
        });

        window.__modalObserver = observer;
    }

    function stopBlocker() {
        if (!blockerRunning) return;

        console.log("🛑 Stopping blocker");

        blockerRunning = false;

        if (window.__modalObserver) {
            window.__modalObserver.disconnect();
        }

        // 🔥 FORCE RELOAD TO RESTORE MODAL
        console.log("🔄 Reloading page to restore modal...");
        location.reload();
    }

    // 🚀 Initial check
    checkAccess();

    // 🔁 Heartbeat every 10 seconds/ 10000 miliseconds
    setInterval(checkAccess, 10000);

})();