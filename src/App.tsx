import { useState } from 'react';
import { Upload, Image as ImageIcon, Loader2 } from 'lucide-react';
import { TAMIL_NADU_PARTIES, PoliticalParty } from './types';
import { generateRealisticPoster } from './services/openai';

function App() {
  const [selectedParty, setSelectedParty] = useState<PoliticalParty | null>(null);
  const [userImage, setUserImage] = useState<File | null>(null);
  const [userImagePreview, setUserImagePreview] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [finalImage, setFinalImage] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUserImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setFinalImage('');
      setError('');
    }
  };

  const handleGenerate = async () => {
    if (!selectedParty || !userImage) {
      setError('Please select a party and upload your image');
      return;
    }

    setIsGenerating(true);
    setError('');
    setFinalImage('');

    try {
      const generatedImage = await generateRealisticPoster(
        userImage,
        selectedParty.id,
        selectedParty.leader
      );
      setFinalImage(generatedImage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!finalImage) return;

    const link = document.createElement('a');
    link.href = finalImage;
    link.download = `${selectedParty?.id}-photo.png`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-green-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-800 mb-3">
              Tamil Nadu Political Party Photo Maker
            </h1>
            <p className="text-gray-600 text-lg">
              Upload your photo and create a memorable image with your favorite party leader
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Select Political Party
                </label>
                <select
                  value={selectedParty?.id || ''}
                  onChange={(e) => {
                    const party = TAMIL_NADU_PARTIES.find(p => p.id === e.target.value);
                    setSelectedParty(party || null);
                    setFinalImage('');
                  }}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none transition-colors"
                >
                  <option value="">Choose a party...</option>
                  {TAMIL_NADU_PARTIES.map((party) => (
                    <option key={party.id} value={party.id}>
                      {party.name}
                    </option>
                  ))}
                </select>
                {selectedParty && (
                  <div className="mt-3 p-3 bg-orange-50 rounded-lg">
                    <p className="text-sm text-gray-700">
                      <span className="font-semibold">Leader:</span> {selectedParty.leader}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Upload Your Photo
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-orange-500 transition-colors bg-gray-50 hover:bg-orange-50"
                  >
                    {userImagePreview ? (
                      <img
                        src={userImagePreview}
                        alt="Preview"
                        className="h-full object-contain"
                      />
                    ) : (
                      <>
                        <Upload className="w-10 h-10 text-gray-400 mb-2" />
                        <p className="text-sm text-gray-500">Click to upload image</p>
                      </>
                    )}
                  </label>
                </div>
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                {error}
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={!selectedParty || !userImage || isGenerating}
              className="w-full py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-lg hover:from-orange-600 hover:to-orange-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              {isGenerating ? (
                <span className="flex items-center justify-center">
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generating Your Photo...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <ImageIcon className="w-5 h-5 mr-2" />
                  Generate Photo with Leader
                </span>
              )}
            </button>
          </div>

          {finalImage && (
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
                Your Final Photo
              </h2>
              <div className="relative">
                <img
                  src={finalImage}
                  alt="Final merged"
                  className="w-full rounded-lg shadow-lg"
                />
              </div>
              <button
                onClick={handleDownload}
                className="w-full mt-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-md"
              >
                Download Image
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
