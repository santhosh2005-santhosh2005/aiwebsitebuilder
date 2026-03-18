import React, { useContext, useEffect, useState } from 'react';
import { Code, Sparkles, ChevronDown } from 'lucide-react';
import { MessagesContext } from '@/context/MessagesContext';

function Header() {
    const { selectedModel, setSelectedModel } = useContext(MessagesContext);
    const [models, setModels] = useState([{ id: 'gemini', name: 'Gemini (Cloud)' }]);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        const fetchOllamaModels = async () => {
            try {
                const response = await fetch('/api/ollama-models');
                const data = await response.json();
                if (data.models) {
                    const localModels = data.models.map(m => ({
                        id: 'ollama:' + m.name,
                        name: 'Ollama: ' + m.name
                    }));
                    setModels([{ id: 'gemini', name: 'Gemini (Cloud)' }, ...localModels]);
                }
            } catch (error) {
                console.error('Error fetching models:', error);
            }
        };
        fetchOllamaModels();
    }, []);

    const selectedModelName = models.find(m => m.id === selectedModel)?.name || 'Gemini (Cloud)';

    return (
        <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    {/* Logo and Title */}
                    <div className="flex items-center space-x-3">
                        <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-2 rounded-lg">
                            <Code className="h-5 w-5 text-white" />
                        </div>
                        <h1 className="text-xl font-bold text-white">
                            AI Powered Website Builder
                        </h1>
                    </div>

                    <div className="flex items-center space-x-4">
                        {/* Model Selector */}
                        <div className="relative">
                            <button
                                onClick={() => setIsOpen(!isOpen)}
                                className="flex items-center space-x-2 bg-gray-800 text-gray-300 hover:text-white px-3 py-1.5 rounded-md text-sm font-medium border border-gray-700 hover:border-gray-500 transition-colors"
                            >
                                <span>{selectedModelName}</span>
                                <ChevronDown className="h-4 w-4" />
                            </button>

                            {isOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-md shadow-lg py-1 z-50">
                                    {models.map((model) => (
                                        <button
                                            key={model.id}
                                            onClick={() => {
                                                setSelectedModel(model.id);
                                                setIsOpen(false);
                                            }}
                                            className={`block w-full text-left px-4 py-2 text-sm ${selectedModel === model.id ? 'bg-blue-600/20 text-blue-400' : 'text-gray-300 hover:bg-gray-700 hover:text-white'} transition-colors`}
                                        >
                                            {model.name}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Status Badge */}
                        <div className="flex items-center space-x-2 bg-green-500/10 text-green-400 px-3 py-1.5 rounded-full text-sm font-medium">
                            <Sparkles className="h-4 w-4" />
                            <span>AI Ready</span>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Header;