const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

async function fetchLeaderAsFile(leaderId: string): Promise<File> {
  const response = await fetch(`/${leaderId}.jpg`);
  if (!response.ok) {
    throw new Error(`Leader image not found for ${leaderId.toUpperCase()}`);
  }

  const blob = await response.blob();
  return new File([blob], `${leaderId}.jpg`, { type: blob.type || 'image/jpeg' });
}

export async function generateRealisticPoster(
  userImage: File,
  leaderId: string,
  leaderName: string
): Promise<string> {
  if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your_openai_api_key_here') {
    throw new Error('Please add your OpenAI API key to the .env file');
  }

  const leaderImage = await fetchLeaderAsFile(leaderId);
  const prompt = `Create one highly photorealistic Tamil political poster by combining both provided images.
STRICT COMPOSITION RULES (must follow):
1) Keep ${leaderName} seated on a wooden chair in a vintage indoor set.
2) Keep the person from image 2 as a full-body standing figure near the chair (left side), not cropped.
3) Show both subjects from head to at least knee/foot area like a campaign poster, not a selfie close-up.
4) Maintain realistic relative body scale: standing person slightly behind/near the seated leader.
5) Preserve exact facial identity of the uploaded person from image 2. Do not replace face with actor/celebrity look.
6) Preserve white clothing style and natural skin tones for both.
7) Match shadows, direction of light, depth, and perspective so they appear photographed together.
8) No sticker/cutout effect, no white borders, no blur halos, no text.
Output should look like a realistic vintage political photoshoot scene.`;

  try {
    const formData = new FormData();
    formData.append('model', 'gpt-image-1');
    formData.append('prompt', prompt);
    formData.append('size', '1024x1536');
    formData.append('quality', 'high');
    formData.append('image[]', leaderImage);
    formData.append('image[]', userImage);

    const response = await fetch('https://api.openai.com/v1/images/edits', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: formData
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Failed to generate image');
    }

    const data = await response.json();
    const base64Image = data?.data?.[0]?.b64_json;
    if (!base64Image) {
      throw new Error('Image generation did not return data');
    }

    return `data:image/png;base64,${base64Image}`;
  } catch (error) {
    console.error('Error generating image:', error);
    throw error;
  }
}
