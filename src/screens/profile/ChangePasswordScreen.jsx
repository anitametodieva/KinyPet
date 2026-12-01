import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "../../context/AuthContext";
import { COLORS } from "../../constants/colors";
import AppButton from "../../components/AppButton";
import AppInput from "../../components/AppInput";
import AuthDecorations from "../../components/AuthDecorations";
import { supabase } from "../../services/supabase";

export default function ChangePasswordScreen({ navigation }) {
  const { user } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Keyboard and scrolling
  const scrollRef = useRef(null);
  const fieldPositions = useRef({});
  const formPosition = useRef(0);
  const scrollTimeout = useRef(null);

  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showSubscription = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (event) => {
        setKeyboardHeight(event.endCoordinates.height);
      },
    );

    const hideSubscription = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        setKeyboardHeight(0);
        clearTimeout(scrollTimeout.current);
      },
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
      clearTimeout(scrollTimeout.current);
    };
  }, []);

  function registerField(field, event) {
    fieldPositions.current[field] = event.nativeEvent.layout.y;
  }

  function scrollToField(field) {
    clearTimeout(scrollTimeout.current);

    scrollTimeout.current = setTimeout(() => {
      const fieldY = fieldPositions.current[field];

      if (fieldY === undefined) return;

      scrollRef.current?.scrollTo({
        y: Math.max(0, formPosition.current + fieldY - 35),
        animated: true,
      });
    }, 350);
  }

  function validateForm() {
    const newErrors = {};

    if (!currentPassword) {
      newErrors.currentPassword = "Current password is required.";
    }

    if (!newPassword) {
      newErrors.newPassword = "New password is required.";
    } else if (newPassword.length < 8) {
      newErrors.newPassword = "Password must be at least 8 characters.";
    } else if (newPassword === currentPassword) {
      newErrors.newPassword =
        "New password must be different from your current password.";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your new password.";
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  async function handleChangePassword() {
    Keyboard.dismiss();

    if (isSubmitting) return;
    if (!validateForm()) return;

    if (!user?.email) {
      Alert.alert("Error", "Please sign in again.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: user.email,
          password: currentPassword,
        });

      if (signInError) {
        if (signInError.code === "invalid_credentials") {
          setErrors((prev) => ({
            ...prev,
            currentPassword: "Current password is incorrect.",
          }));

          return;
        }

        throw signInError;
      }

      if (data.user?.id !== user.id) {
        throw new Error("Unable to verify your account.");
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) throw updateError;

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setErrors({});

      Alert.alert(
        "Password Updated",
        "Your password has been changed successfully.",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ],
        { cancelable: false },
      );
    } catch (error) {
      Alert.alert(
        "Password Change Failed",
        error.message || "Could not update your password.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <AuthDecorations variant="register" />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            disabled={isSubmitting}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </Pressable>

          <Text style={styles.headerTitle}>Change Password</Text>

          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[
            styles.content,
            {
              paddingBottom: keyboardHeight > 0 ? 220 : 50,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="none"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.iconContainer}>
            <Ionicons
              name="lock-closed-outline"
              size={42}
              color={COLORS.primary}
            />
          </View>

          <Text style={styles.title}>Update Your Password</Text>

          <Text style={styles.subtitle}>
            Keep your KinyPet account secure by choosing a strong password.
          </Text>

          <View
            style={styles.form}
            pointerEvents={isSubmitting ? "none" : "auto"}
            onLayout={(event) => {
              formPosition.current = event.nativeEvent.layout.y;
            }}
          >
            <View onLayout={(event) => registerField("currentPassword", event)}>
              <AppInput
                label="Current Password"
                icon="lock-closed-outline"
                placeholder="Enter your current password"
                value={currentPassword}
                onChangeText={(value) => {
                  setCurrentPassword(value);
                  setErrors((prev) => ({
                    ...prev,
                    currentPassword: undefined,
                    newPassword: undefined,
                  }));
                }}
                onFocus={() => scrollToField("currentPassword")}
                error={errors.currentPassword}
                secure
                autoCapitalize="none"
                autoComplete="current-password"
              />
            </View>

            <View onLayout={(event) => registerField("newPassword", event)}>
              <AppInput
                label="New Password"
                icon="lock-closed-outline"
                placeholder="At least 8 characters"
                value={newPassword}
                onChangeText={(value) => {
                  setNewPassword(value);
                  setErrors((prev) => ({
                    ...prev,
                    newPassword: undefined,
                    confirmPassword: undefined,
                  }));
                }}
                onFocus={() => scrollToField("newPassword")}
                error={errors.newPassword}
                secure
                autoCapitalize="none"
                autoComplete="new-password"
              />
            </View>

            <View onLayout={(event) => registerField("confirmPassword", event)}>
              <AppInput
                label="Confirm New Password"
                icon="lock-closed-outline"
                placeholder="Repeat your new password"
                value={confirmPassword}
                onChangeText={(value) => {
                  setConfirmPassword(value);
                  setErrors((prev) => ({
                    ...prev,
                    confirmPassword: undefined,
                  }));
                }}
                onFocus={() => scrollToField("confirmPassword")}
                error={errors.confirmPassword}
                secure
                autoCapitalize="none"
                autoComplete="new-password"
              />
            </View>
          </View>

          <AppButton
            title={isSubmitting ? "Updating..." : "Change Password"}
            onPress={handleChangePassword}
            disabled={isSubmitting}
            style={styles.submitButton}
          />

          <AppButton
            title="Cancel"
            variant="secondary"
            onPress={() => navigation.goBack()}
            disabled={isSubmitting}
            style={styles.cancelButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  keyboardContainer: {
    flex: 1,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  headerSpacer: {
    width: 42,
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.text,
  },

  content: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 50,
  },

  iconContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 24,
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    color: COLORS.text,
    textAlign: "center",
    marginBottom: 12,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 28,
  },

  form: {
    gap: 18,
  },

  submitButton: {
    marginTop: 26,
  },

  cancelButton: {
    marginTop: 12,
  },
});
