"use client"
import React, { useState, useEffect } from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import Header from '@/components/custom/Header';
import { MessagesContext } from '@/context/MessagesContext';

function Provider({ children }) {
  const [messages, setMessages] = useState();
  const [selectedModel, setSelectedModel] = useState("gemini");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Load persisted model if any
    const savedModel = localStorage.getItem('ai_builder_model');
    if (savedModel) {
      setSelectedModel(savedModel);
    }
  }, []);

  const handleModelChange = (model) => {
    setSelectedModel(model);
    localStorage.setItem('ai_builder_model', model);
  };

  if (!mounted) {
    return (
      <div>
        <MessagesContext.Provider value={{ messages, setMessages, selectedModel, setSelectedModel: handleModelChange }}>
          <Header />
          {children}
        </MessagesContext.Provider>
      </div>
    );
  }

  return (
    <div>
      <MessagesContext.Provider value={{ messages, setMessages, selectedModel, setSelectedModel: handleModelChange }}>
        <NextThemesProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <Header />
          {children}
        </NextThemesProvider>
      </MessagesContext.Provider>
    </div>
  );
}

export default Provider;