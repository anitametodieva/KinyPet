import { useCallback, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../services/supabase";
import { COLORS } from "../../constants/colors";
import AuthDecorations from "../../components/AuthDecorations";
import { getProfilePhotoUrl } from "../../services/profilePhotoService";

function StatCard({ icon, label, value, color, loading, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.statCard, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={30} color={color} />

      {loading ? (
        <ActivityIndicator
          size="small"
          color={COLORS.primary}
          style={styles.statLoader}
        />
      ) : (
        <Text style={styles.statValue}>{value ?? "—"}</Text>
      )}

      <Text style={styles.statLabel}>{label}</Text>
    </Pressable>
  );
}

export default function ProfileScreen({ navigation }) {
  const { user, refreshUser, signOut } = useAuth();
  const userId = user?.id;

  const fullName = user?.user_metadata?.full_name || "Pet Parent";
  const email = user?.email || "";
  const avatarPath = user?.user_metadata?.avatar_path;
  const [avatarUrl, setAvatarUrl] = useState(null);

  const avatarCache = useRef({
    path: null,
    url: null,
    expiresAt: 0,
  });

  const [stats, setStats] = useState({
    pets: null,
    medicalRecords: null,
    appointments: null,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState("");

  const loadStatistics = useCallback(async () => {
    if (!userId) {
      setError("Please sign in again.");
      setLoading(false);
      return;
    }

    setError("");

    try {
      const [petsResult, medicalResult, appointmentsResult] = await Promise.all(
        [
          supabase
            .from("pets")
            .select("id", { count: "exact", head: true })
            .eq("user_id", userId),

          supabase
            .from("medical_records")
            .select("id", { count: "exact", head: true })
            .eq("user_id", userId),

          supabase
            .from("appointments")
            .select("id", { count: "exact", head: true })
            .eq("user_id", userId),
        ],
      );

      if (petsResult.error) throw petsResult.error;
      if (medicalResult.error) throw medicalResult.error;
      if (appointmentsResult.error) throw appointmentsResult.error;

      setStats({
        pets: petsResult.count ?? 0,
        medicalRecords: medicalResult.count ?? 0,
        appointments: appointmentsResult.count ?? 0,
      });
    } catch (err) {
      console.error("Profile statistics error:", err.message);
      setError("Unable to load your statistics.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const loadProfilePhoto = useCallback(async (path) => {
    if (!path) {
      avatarCache.current = {
        path: null,
        url: null,
        expiresAt: 0,
      };

      setAvatarUrl(null);
      return;
    }

    const cached = avatarCache.current;

    if (cached.path === path && cached.url && Date.now() < cached.expiresAt) {
      return;
    }

    try {
      const url = await getProfilePhotoUrl(path);

      avatarCache.current = {
        path,
        url,
        expiresAt: Date.now() + 55 * 60 * 1000,
      };

      setAvatarUrl(url);
    } catch (error) {
      console.error("Profile photo error:", error.message);

      if (cached.path !== path) {
        setAvatarUrl(null);
      }
    }
  }, []);

  const loadProfile = useCallback(async () => {
    try {
      const updatedUser = await refreshUser();

      await loadProfilePhoto(updatedUser?.user_metadata?.avatar_path);
    } catch (error) {
      console.error("Profile refresh error:", error.message);

      await loadProfilePhoto(avatarPath);
    }
  }, [refreshUser, loadProfilePhoto, avatarPath]);

  useFocusEffect(
    useCallback(() => {
      loadStatistics();
      loadProfile();
    }, [loadStatistics, loadProfile]),
  );

  async function handleRefresh() {
    setRefreshing(true);

    try {
      await Promise.all([loadStatistics(), loadProfile()]);
    } finally {
      setRefreshing(false);
    }
  }

  function handleLogout() {
    if (isLoggingOut) return;

    Alert.alert(
      "Log Out",
      "Are you sure you want to log out of your account?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Log Out",
          style: "destructive",
          onPress: async () => {
            setIsLoggingOut(true);

            try {
              await signOut();
            } catch (error) {
              Alert.alert(
                "Logout Failed",
                error.message || "Could not log out. Please try again.",
              );

              setIsLoggingOut(false);
            }
          },
        },
      ],
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <AuthDecorations />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      >
        <View style={styles.brand}>
          <Image
            source={require("../../../assets/images/decorations/logo-symbol.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <Text style={styles.brandName}>KinyPet</Text>
        </View>

        <Text style={styles.title}>Profile</Text>

        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            {avatarUrl ? (
              <Image
                source={{ uri: avatarUrl }}
                style={styles.avatarImage}
                onError={() => {
                  avatarCache.current = {
                    path: null,
                    url: null,
                    expiresAt: 0,
                  };

                  setAvatarUrl(null);
                }}
              />
            ) : (
              <Ionicons
                name="person-outline"
                size={65}
                color={COLORS.primary}
              />
            )}
          </View>

          <Text style={styles.fullName}>{fullName}</Text>
          <Text style={styles.email}>{email}</Text>
          <Pressable
            style={styles.editProfileButton}
            onPress={() => navigation.navigate("EditProfile")}
            accessibilityRole="button"
          >
            <Ionicons name="create-outline" size={18} color={COLORS.surface} />

            <Text style={styles.editProfileText}>Edit Profile</Text>
          </Pressable>
        </View>

        <View style={styles.statsContainer}>
          <StatCard
            icon="paw"
            label="My Pets"
            value={stats.pets}
            color={COLORS.secondary}
            loading={loading}
            onPress={() => navigation.navigate("Pets")}
          />

          <StatCard
            icon="medkit"
            label="Medical Records"
            value={stats.medicalRecords}
            color={COLORS.primary}
            loading={loading}
            onPress={() => navigation.navigate("Medical")}
          />

          <StatCard
            icon="calendar-outline"
            label="Appointments"
            value={stats.appointments}
            color={COLORS.secondary}
            loading={loading}
            onPress={() => navigation.navigate("Appointments")}
          />
        </View>

        <View style={styles.settingsContainer}>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate("ChangePassword")}
            disabled={isLoggingOut}
            style={({ pressed }) => [
              styles.settingsRow,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.settingsIcon}>
              <Ionicons
                name="lock-closed-outline"
                size={22}
                color={COLORS.primary}
              />
            </View>

            <Text style={styles.settingsText}>Change Password</Text>

            <Ionicons
              name="chevron-forward"
              size={20}
              color={COLORS.textSecondary}
            />
          </Pressable>

          <View style={styles.settingsDivider} />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Log out"
            onPress={handleLogout}
            disabled={isLoggingOut}
            style={({ pressed }) => [
              styles.settingsRow,
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.settingsIcon, styles.logoutIcon]}>
              <Ionicons name="log-out-outline" size={22} color={COLORS.error} />
            </View>

            <Text style={[styles.settingsText, styles.logoutText]}>
              {isLoggingOut ? "Logging out..." : "Log Out"}
            </Text>

            {isLoggingOut ? (
              <ActivityIndicator size="small" color={COLORS.error} />
            ) : (
              <Ionicons name="chevron-forward" size={20} color={COLORS.error} />
            )}
          </Pressable>
        </View>

        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>

            <Pressable accessibilityRole="button" onPress={loadStatistics}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 40,
  },

  brand: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginBottom: 16,
  },

  logo: {
    width: 38,
    height: 38,
  },

  brandName: {
    fontSize: 25,
    fontWeight: "700",
    color: COLORS.primary,
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    color: COLORS.text,
    textAlign: "center",
    marginBottom: 24,
  },

  profileSection: {
    alignItems: "center",
    backgroundColor: COLORS.primaryLight,
    borderRadius: 28,
    paddingVertical: 26,
    paddingHorizontal: 12,
  },

  avatar: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: COLORS.surface,
    borderWidth: 5,
    borderColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
    elevation: 3,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },

  fullName: {
    fontSize: 24,
    fontWeight: "700",
    color: COLORS.text,
    textAlign: "center",
  },

  email: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
    textAlign: "center",
  },

  statsContainer: {
    flexDirection: "row",
    gap: 10,
    marginTop: 24,
  },

  statCard: {
    flex: 1,
    minWidth: 0,
    minHeight: 140,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    paddingHorizontal: 5,
    paddingVertical: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
    shadowColor: COLORS.text,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },

  statValue: {
    fontSize: 26,
    fontWeight: "700",
    color: COLORS.text,
    marginTop: 10,
  },

  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: "500",
    textAlign: "center",
    marginTop: 5,
    minHeight: 32,
  },

  statLoader: {
    marginTop: 14,
    marginBottom: 6,
  },

  pressed: {
    opacity: 0.75,
  },

  errorContainer: {
    alignItems: "center",
    marginTop: 18,
    padding: 14,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
  },

  errorText: {
    color: COLORS.error,
    fontSize: 13,
    textAlign: "center",
  },

  retryText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: "600",
    marginTop: 10,
  },

  editProfileButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 20,
  },

  editProfileText: {
    color: COLORS.surface,
    fontSize: 14,
    fontWeight: "600",
  },

  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 65,
  },

  settingsContainer: {
    marginTop: 24,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },

  settingsIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  settingsText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.text,
  },

  settingsDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: 16,
  },

  logoutIcon: {
    backgroundColor: "#FCE8EB",
  },

  logoutText: {
    color: COLORS.error,
  },
});
