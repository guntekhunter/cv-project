export const makeCircularBWImage = async (
    base64: string,
    size = 120,
    border = 6
): Promise<string> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = base64;

        img.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;

            const ctx = canvas.getContext("2d")!;
            const radius = size / 2;

            // Draw white border
            ctx.beginPath();
            ctx.arc(radius, radius, radius, 0, Math.PI * 2);
            ctx.fillStyle = "white";
            ctx.fill();

            // Clip circle
            ctx.save();
            ctx.beginPath();
            ctx.arc(radius, radius, radius - border, 0, Math.PI * 2);
            ctx.clip();

            // Draw image centered
            // First, handle aspect ratio to avoid stretching if the image isn't square
            const aspectRatio = img.width / img.height;
            let drawWidth = size;
            let drawHeight = size;
            let offsetX = 0;
            let offsetY = 0;

            if (aspectRatio > 1) {
                drawWidth = size * aspectRatio;
                offsetX = -(drawWidth - size) / 2;
            } else {
                drawHeight = size / aspectRatio;
                offsetY = -(drawHeight - size) / 2;
            }

            ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
            ctx.restore();

            // Convert to grayscale
            const imageData = ctx.getImageData(0, 0, size, size);
            for (let i = 0; i < imageData.data.length; i += 4) {
                const avg =
                    (imageData.data[i] +
                        imageData.data[i + 1] +
                        imageData.data[i + 2]) / 3;
                imageData.data[i] = avg;
                imageData.data[i + 1] = avg;
                imageData.data[i + 2] = avg;
            }
            ctx.putImageData(imageData, 0, 0);

            resolve(canvas.toDataURL("image/png"));
        };

        img.onerror = () => {
            resolve(base64); // Fallback to original if processing fails
        };
    });
};

export const makeCircularColorImage = async (
    base64: string,
    size = 120,
    border = 0
): Promise<string> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = base64;

        img.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;

            const ctx = canvas.getContext("2d")!;
            const radius = size / 2;

            if (border > 0) {
                // Draw white border
                ctx.beginPath();
                ctx.arc(radius, radius, radius, 0, Math.PI * 2);
                ctx.fillStyle = "white";
                ctx.fill();
            }

            // Clip circle
            ctx.save();
            ctx.beginPath();
            ctx.arc(radius, radius, radius - border, 0, Math.PI * 2);
            ctx.clip();

            // Draw image centered
            const aspectRatio = img.width / img.height;
            let drawWidth = size;
            let drawHeight = size;
            let offsetX = 0;
            let offsetY = 0;

            if (aspectRatio > 1) {
                drawWidth = size * aspectRatio;
                offsetX = -(drawWidth - size) / 2;
            } else {
                drawHeight = size / aspectRatio;
                offsetY = -(drawHeight - size) / 2;
            }

            ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
            ctx.restore();

            resolve(canvas.toDataURL("image/png"));
        };

        img.onerror = () => {
            resolve(base64); // Fallback to original if processing fails
        };
    });
};

export const normalizeImage = async (
    base64: string,
): Promise<string> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = base64;

        img.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = img.width;
            canvas.height = img.height;

            const ctx = canvas.getContext("2d")!;
            ctx.drawImage(img, 0, 0);

            resolve(canvas.toDataURL("image/png"));
        };

        img.onerror = () => {
            resolve(base64);
        };
    });
};
