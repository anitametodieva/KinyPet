import { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  Alert,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../services/supabase";
import { COLORS } from "../../constants/colors";
import AppButton from "../../components/AppButton";
import PetPhotoPicker from "../../components/PetPhotoPicker";

import {
  uploadProfilePhoto,
  getProfilePhotoUrl,
  deleteProfilePhoto,
} from "../../services/profilePhotoService";

export default function EditProfileScreen({ navigation }) {
  const { user } = useAuth();

  const userId = user?.id;
  const avatarPath = user?.user_metadata?.avatar_path;

  const [fullName, setFullName] = useState(
    user?.user_metadata?.full_name || "",
  );

  const [photo, setPhoto] = useState(null);
  const [existingPhotoUrl, setExistingPhotoUrl] = useState(null);
  const [nameError, setNameError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    if (avatarPath) {
      getProfilePhotoUrl(avatarPath)
        .then((url) => {
          if (active) {
            setExistingPhotoUrl(url);
          }
        })
        .catch((error) => {
          console.error("Profile photo error:", error.message);
        });
    }

    return () => {
      active = false;
    };
  }, [avatarPath]);

  function validateForm() {
    const name = fullName.trim();

    if (!name) {
      setNameError("Full name is required.");
      return false;
    }

    if (name.length < 2) {
      setNameError("Name must contain at least 2 characters.");
      return false;
    }

    if (name.length > 60) {
      setNameError("Name must contain no more than 60 characters.");
      return false;
    }

    setNameError("");
    return true;
  }

  async function handleSave() {
    Keyboard.dismiss();

    if (saving) return;
    if (!validateForm()) return;

    if (!userId) {
      Alert.alert("Error", "Please sign in again.");
      return;
    }

    setSaving(true);

    let newPhotoPath = null;
    let updateStarted = false;

    try {
      if (photo) {
        newPhotoPath = await uploadProfilePhoto(photo, userId);
      }

      updateStarted = true;

      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: fullName.trim(),
          ...(newPhotoPath ? { avatar_path: newPhotoPath } : {}),
        },
      });

      if (error) throw error;

      if (newPhotoPath && avatarPath) {
        try {
          await deleteProfilePhoto(avatarPath, userId);
        } catch (cleanupError) {
          console.warn(
            "Old profile photo cleanup error:",
            cleanupError.message,
          );
        }
      }

      Alert.alert(
        "Success",
        "Your profile has been updated.",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ],
        { cancelable: false },
      );
    } catch (error) {
      console.error("Profile update error:", error.message);

      if (newPhotoPath) {
        try {
          if (!updateStarted) {
            await deleteProfilePhoto(newPhotoPath, userId);
          } else {
            const { data, error: userError } = await supabase.auth.getUser();

            if (
              !userError &&
              data.user?.id === userId &&
              data.user?.user_metadata?.avatar_path !== newPhotoPath
            ) {
              await deleteProfilePhoto(newPhotoPath, userId);
            }
          }
        } catch (cleanupError) {
          console.warn("Profile photo cleanup error:", cleanupError.message);
        }
      }

      Alert.alert(
        "Unable to save profile",
        "Please check your profile and try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            disabled={saving}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </Pressable>

          <Text style={styles.title}>Edit Profile</Text>

          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View pointerEvents={saving ? "none" : "auto"}>
            <PetPhotoPicker
              photo={photo}
              onChangePhoto={setPhoto}
              existingPhotoUrl={existingPhotoUrl}
              placeholderIcon="person-outline"
              dialogTitle="Profile Photo"
              includeBase64={false}
            />
          </View>

          <View style={styles.formCard}>
            <Text style={styles.label}>Full Name</Text>

            <TextInput
              style={[styles.input, nameError && styles.inputError]}
              value={fullName}
              onChangeText={(value) => {
                setFullName(value);
                setNameError("");
              }}
              placeholder="Enter your full name"
              placeholderTextColor={COLORS.textSecondary}
              autoCapitalize="words"
              autoCorrect={false}
              editable={!saving}
            />

            {nameError ? (
              <Text style={styles.errorText}>{nameError}</Text>
            ) : null}

            <Text style={styles.label}>Email</Text>

            <View style={styles.emailContainer}>
              <Ionicons
                name="mail-outline"
                size={20}
                color={COLORS.textSecondary}
              />

              <Text style={styles.emailText}>{user?.email || ""}</Text>

              <Ionicons
                name="lock-closed-outline"
                size={17}
                color={COLORS.textSecondary}
              />
            </View>

            <Text style={styles.helperText}>
              Your email address cannot be changed here.
            </Text>
          </View>

          <AppButton
            title={saving ? "Saving..." : "Save Changes"}
            onPress={handleSave}
            disabled={saving}
            style={styles.saveButton}
          />

          <AppButton
            title="Cancel"
            variant="secondary"
            onPress={() => navigation.goBack()}
            disabled={saving}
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

  title: {
    fontSize: 24,
    fontWeight: "700",
    color: COLORS.text,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 50,
  },

  formCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    marginTop: 24,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 9,
  },

  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    paddingHorizontal: 14,
    fontSize: 15,
    color: COLORS.text,
    backgroundColor: COLORS.background,
    marginBottom: 20,
  },

  inputError: {
    borderColor: COLORS.error,
    marginBottom: 5,
  },

  errorText: {
    color: COLORS.error,
    fontSize: 12,
    marginBottom: 18,
  },

  emailContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 52,
    paddingHorizontal: 14,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
  },

  emailText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textSecondary,
  },

  helperText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 9,
    lineHeight: 18,
  },

  saveButton: {
    marginTop: 26,
  },

  cancelButton: {
    marginTop: 12,
  },
});
