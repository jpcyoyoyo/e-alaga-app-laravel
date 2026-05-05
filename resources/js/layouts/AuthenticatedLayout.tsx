import React from 'react';
import AppLayout from '@/layouts/app-layout';

interface AuthenticatedLayoutProps {
    children: React.ReactNode;
}

export default function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {
    return <AppLayout>{children}</AppLayout>;
}
