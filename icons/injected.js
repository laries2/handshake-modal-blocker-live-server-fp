function injectScript(code) {
    try {
        const blob = new Blob([code], { type: "text/javascript" });
        const url = URL.createObjectURL(blob);

        const script = document.createElement("script");
        script.src = url;

        script.onload = () => {
            script.remove();
            URL.revokeObjectURL(url);
        };

        (document.head || document.documentElement).appendChild(script);

    } catch (err) {
        console.error("Injection failed:", err);
    }
}