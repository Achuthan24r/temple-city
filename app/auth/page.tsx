'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthRolePage() {
    const router = useRouter();

    useEffect(() => {
        // Redirect everyone straight to the citizen auth route automatically.
        // The industry route is now unlinked and hidden.
        router.replace('/auth/citizen');
    }, [router]);

    return null;
}
