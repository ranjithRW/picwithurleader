export async function mergeImages(
  userImageFile: File,
  leaderImageUrl: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      reject(new Error('Could not get canvas context'));
      return;
    }

    const leaderImg = new Image();
    leaderImg.crossOrigin = 'anonymous';

    leaderImg.onload = () => {
      canvas.width = 1024;
      canvas.height = 1024;

      ctx.drawImage(leaderImg, 0, 0, canvas.width, canvas.height);

      const userImg = new Image();
      const reader = new FileReader();

      reader.onload = (e) => {
        userImg.onload = () => {
          const cutoutCanvas = document.createElement('canvas');
          cutoutCanvas.width = userImg.width;
          cutoutCanvas.height = userImg.height;
          const cutoutCtx = cutoutCanvas.getContext('2d');

          if (!cutoutCtx) {
            reject(new Error('Could not process user image'));
            return;
          }

          cutoutCtx.drawImage(userImg, 0, 0);
          const imageData = cutoutCtx.getImageData(0, 0, cutoutCanvas.width, cutoutCanvas.height);
          const data = imageData.data;

          // Remove very light backgrounds so the user blends naturally.
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const brightness = (r + g + b) / 3;
            const maxChannelDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(b - r));

            if (brightness > 240 && maxChannelDiff < 22) {
              data[i + 3] = 0;
            } else if (brightness > 220 && maxChannelDiff < 28) {
              data[i + 3] = Math.min(data[i + 3], 90);
            }
          }

          cutoutCtx.putImageData(imageData, 0, 0);

          // Place user larger and aligned to bottom, similar to poster-style compositions.
          const targetHeight = canvas.height * 0.72;
          const scale = targetHeight / userImg.height;
          const userWidth = userImg.width * scale;
          const userHeight = userImg.height * scale;

          const userX = 90;
          const userY = canvas.height - userHeight - 40;

          // Add soft grounding shadow.
          const shadowGradient = ctx.createRadialGradient(
            userX + userWidth * 0.5,
            canvas.height - 25,
            20,
            userX + userWidth * 0.5,
            canvas.height - 25,
            userWidth * 0.6
          );
          shadowGradient.addColorStop(0, 'rgba(0, 0, 0, 0.35)');
          shadowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = shadowGradient;
          ctx.fillRect(userX - 40, canvas.height - 70, userWidth + 80, 80);

          ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
          ctx.shadowBlur = 14;
          ctx.shadowOffsetX = 2;
          ctx.shadowOffsetY = 8;
          ctx.drawImage(cutoutCanvas, userX, userY, userWidth, userHeight);
          ctx.shadowColor = 'transparent';
          ctx.shadowBlur = 0;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 0;

          const finalImage = canvas.toDataURL('image/png');
          resolve(finalImage);
        };

        userImg.onerror = () => {
          reject(new Error('Failed to load user image'));
        };

        userImg.src = e.target?.result as string;
      };

      reader.onerror = () => {
        reject(new Error('Failed to read user image file'));
      };

      reader.readAsDataURL(userImageFile);
    };

    leaderImg.onerror = () => {
      reject(new Error('Failed to load leader image'));
    };

    leaderImg.src = leaderImageUrl;
  });
}
