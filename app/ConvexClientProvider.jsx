"use client";

import React from 'react';

// Convex removed — using localStorage for workspace persistence
const ConvexClientProvider = ({ children }) => {
    return <>{children}</>;
};

export default ConvexClientProvider;