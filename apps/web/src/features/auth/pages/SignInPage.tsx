import { AuthLayout } from '../components/AuthLayout';
import { SignInForm } from '../components/SignInForm';
import { useAuthPrefetch } from '../hooks/useAuthPrefetch';

export function SignInPage() {
  useAuthPrefetch();

  return (
    <AuthLayout
      title="sign in"
      lead="Welcome back. Sign in to manage your bookings and deposits."
      imageSrc="/images/4.jpg"
      imageAlt="Creative editorial hair and makeup artistry by Marked by Francene"
      switchPrompt="New here?"
      switchLabel="Create an account"
      switchTo="/register"
    >
      <SignInForm />
    </AuthLayout>
  );
}
