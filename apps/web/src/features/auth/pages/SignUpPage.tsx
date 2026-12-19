import { AuthLayout } from '../components/AuthLayout';
import { SignUpForm } from '../components/SignUpForm';
import { useAuthPrefetch } from '../hooks/useAuthPrefetch';

export function SignUpPage() {
  useAuthPrefetch({ preloadClientPortal: true });

  return (
    <AuthLayout
      title="create your account"
      lead="Book appointments, upload your deposit receipt, and track your glam sessions in one place."
      imageSrc="/images/3.jpg"
      imageAlt="Radiant event hair and makeup artistry by Marked by Francene"
      switchPrompt="Already have an account?"
      switchLabel="Sign in"
      switchTo="/login"
    >
      <SignUpForm />
    </AuthLayout>
  );
}
