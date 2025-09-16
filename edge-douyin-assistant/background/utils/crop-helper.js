export async function cropImage(imageDataUrl, region) {
    const image = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = imageDataUrl;
    });

    const canvas = new OffscreenCanvas(region.width, region.height);
    const ctx = canvas.getContext('2d');
    
    // 从完整图像中裁剪出指定区域
    ctx.drawImage(image, region.x, region.y, region.width, region.height, 0, 0, region.width, region.height);
    
    const blob = await canvas.convertToBlob({ type: 'image/webp', quality: 0.8 });
    
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}