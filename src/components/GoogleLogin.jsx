import { useEffect } from 'react';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function GoogleLogin({ onSuccess, onError }) {
  useEffect(() => {
    // Load Google Identity Services script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    script.onload = () => {
      if (window.google && window.google.accounts) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleCredentialResponse,
        });
        window.google.accounts.id.renderButton(
          document.getElementById('google-signin-btn'),
          { theme: 'outline', size: 'large' }
        );
      }
    };

    return () => {
      document.body.removeChild(script);
    };
    // eslint-disable-next-line
  }, []);

  function handleCredentialResponse(response) {
    if (response.credential) {
      // Send the credential (JWT) to your backend or decode it here
      if (onSuccess) onSuccess(response.credential);
    } else {
      if (onError) onError('No credential received');
    }
  }

  return <div id="google-signin-btn"></div>;
}
