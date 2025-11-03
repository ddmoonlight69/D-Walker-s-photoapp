import React from 'react';

export const ApiKeyHelp: React.FC = () => {
    return (
        <div className="mt-4 p-4 bg-gray-900/50 rounded-lg text-xs text-gray-400 space-y-2">
            <p>
                The <strong>Veo</strong> video generation model is a powerful tool that requires a Gemini API key associated with a billing-enabled Google Cloud project.
            </p>
            <p>
                This ensures fair use and allows Google to provide this cutting-edge technology. Your key is handled securely by the environment and is not stored by this application.
            </p>
            <p>
                For more details, please see the{' '}
                <a
                    href="https://ai.google.dev/gemini-api/docs/billing"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-purple-400 hover:underline"
                >
                    official billing documentation
                </a>.
            </p>
        </div>
    );
};
