import { useState } from 'react';
import { CredentialsStep } from './components/CredentialsStep';
import { ProfileStep } from './components/ProfileStep';

export interface RegisterCredentials {
  email: string;
  password: string;
}

export function RegisterView() {
  const [credentials, setCredentials] = useState<RegisterCredentials | null>(
    null,
  );

  if (!credentials) {
    return <CredentialsStep onSubmit={setCredentials} />;
  }

  return <ProfileStep credentials={credentials} />;
}
