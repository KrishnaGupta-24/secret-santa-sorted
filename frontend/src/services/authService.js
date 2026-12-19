import {
  signUp,
  confirmSignUp,
  resendSignUpCode,
  signIn,
  signOut,
  getCurrentUser,
  fetchAuthSession,
} from "aws-amplify/auth";

// Register a new user
export const registerUser = async (email, password) => {
  return await signUp({
    username: email,
    password,
    options: {
      userAttributes: {
        email,
      },
    },
  });
};

// Verify email using confirmation code
export const verifyEmail = async (email, code) => {
  return await confirmSignUp({
    username: email,
    confirmationCode: code,
  });
};

// Resend verification code
export const resendCode = async (email) => {
  return await resendSignUpCode({
    username: email,
  });
};

// Login
export const loginUser = async (email, password) => {
  return await signIn({
    username: email,
    password,
    options: {
      authFlowType: "USER_SRP_AUTH",
    },
  });
};

// Logout
export const logoutUser = async () => {
  return await signOut();
};

// Get currently authenticated user
export const getLoggedInUser = async () => {
  return await getCurrentUser();
};

// Get JWT access token for API requests
export const getAccessToken = async () => {
  const session = await fetchAuthSession();

  const token = session.tokens?.accessToken;

  if (!token) {
    throw new Error("User is not authenticated");
  }

  return token.toString();
};