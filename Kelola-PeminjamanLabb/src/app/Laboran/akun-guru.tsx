
import React, {
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";

import LaboranScreenLayout from "@/components/Organisms/LaboranScreenLayout";

import TeacherFormModal, {
  type TeacherInput,
} from "@/components/Organisms/TeacherFormModal";

import type {
  Teacher,
} from "@/components/Molecules/TeacherCard";

import ConfirmDialog from "@/components/Molecules/ConfirmDialog";
import { useToast } from "@/components/Molecules/Toast";
import { supabase } from "@/lib/supabase";

// ==================== COLORS ====================

const C = {
  navy: "#173B91",
  blue: "#2859D8",
  cyan: "#0F9488",
  white: "#FFFFFF",
  heading: "#132445",
  body: "#43536A",
  muted: "#74829A",
  border: "#E2E9F5",
  green: "#168452",
  red: "#CE4653",
};

// ==================== TYPES ====================

type TeacherRecord = Teacher & {
  is_active: boolean;
};

type AccountFilter =
  | "Semua"
  | "Aktif"
  | "Nonaktif";

type IconName =
  React.ComponentProps<typeof Ionicons>["name"];

const FILTERS: AccountFilter[] = [
  "Semua",
  "Aktif",
  "Nonaktif",
];
      const { data, error } = await supabase
        .from("users")
        .select("id, nama, nip, email")
        .eq("role", "guru")
        .eq("is_active", true)
        .order("nama", { ascending: true });

// ==================== HELPERS ====================

function getInitials(name: string) {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return "GR";

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return (
    words[0][0] +
    words[words.length - 1][0]
  ).toUpperCase();
}

async function getEdgeErrorMessage(
  error: unknown,
  fallback: string
): Promise<string> {
  const context = (
    error as {
      context?: {
        json?: () => Promise<unknown>;
      };
      const teacherData: Teacher[] = (data ?? []).map((item) => ({
        id: item.id,
        nama: item.nama,
        nip: item.nip,
        email: item.email,
      }));

      setTeachers(teacherData);
    } catch (error) {
      console.error("Terjadi kesalahan:", error);
      toast.show("Terjadi kesalahan saat mengambil data Guru");
    } finally {
      setLoading(false);
    }
  )?.context;

  if (context?.json) {
    try {
      const response = await context.json();

      if (
        response &&
        typeof response === "object"
      ) {
        const body = response as {
          message?: string;
          error?: string;
        };

        if (body.message) return body.message;
        if (body.error) return body.error;
      }
    } catch {
      // Gunakan pesan fallback.
    }
  }

  if (error instanceof Error) {
    return `${fallback} ${error.message}`;
  }

  return fallback;
}

// ==================== STAT CARD ====================

function StatCard({
  label,
  value,
  icon,
  tint,
  foreground,
}: {
  label: string;
  value: number;
  icon: IconName;
  tint: string;
  foreground: string;
}) {
  return (
    <View style={styles.statCard}>
      <View
        style={[
          styles.statIcon,
          { backgroundColor: tint },
        ]}
      >
        <Ionicons
          name={icon}
          size={21}
          color={foreground}
        />
      </View>

      <Text style={styles.statValue}>
        {value}
      </Text>

      <Text style={styles.statLabel}>
        {label}
      </Text>
    </View>
  );
}
        const { data, error } = await supabase.functions.invoke(
          "create-teacher",
          {
            body: {
              nama: input.nama.trim(),
              nip: input.nip.trim(),
              email: input.email.trim().toLowerCase(),
              password: input.password,
            },
          },
        );

// ==================== TEACHER CARD ====================

function TeacherAccountCard({
  teacher,
  onEdit,
  onDeactivate,
  busy,
}: {
  teacher: TeacherRecord;
  onEdit: () => void;
  onDeactivate: () => void;
  busy: boolean;
}) {
  const active = teacher.is_active;

  return (
    <View style={styles.teacherCard}>
      <View style={styles.teacherTop}>
        <View
          style={[
            styles.avatar,
            !active && styles.avatarInactive,
          ]}
        >
          <Text
            style={[
              styles.avatarText,
              !active && styles.avatarTextInactive,
            ]}
          >
            {getInitials(teacher.nama)}
          </Text>
        </View>

        <View style={styles.teacherIdentity}>
          <Text
            style={styles.teacherName}
            numberOfLines={2}
          >
            {teacher.nama}
          </Text>

          <Text style={styles.teacherRole}>
            Akun Guru
          </Text>
        </View>
      </View>

      <View style={styles.statusRow}>
        <View
          style={[
            styles.statusBadge,
            active
              ? styles.statusActive
              : styles.statusInactive,
          ]}
        >
          <Ionicons
            name={
              active
                ? "checkmark-circle-outline"
                : "close-circle-outline"
            }
            size={14}
            color={active ? C.green : C.red}
          />

          <Text
            style={[
              styles.statusText,
              {
                color: active
                  ? C.green
                  : C.red,
              },
            ]}
          >
            {active ? "Aktif" : "Nonaktif"}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.infoRow}>
        <Ionicons
          name="card-outline"
          size={17}
          color={C.muted}
        />

        <View style={styles.infoArea}>
          <Text style={styles.infoLabel}>
            NIP
          </Text>

          <Text
            style={styles.infoValue}
            selectable
          >
            {teacher.nip || "-"}
          </Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <Ionicons
          name="mail-outline"
          size={17}
          color={C.muted}
        />

        <View style={styles.infoArea}>
          <Text style={styles.infoLabel}>
            Email
          </Text>

          <Text
            style={styles.infoValue}
            selectable
          >
            {teacher.email || "-"}
          </Text>
        </View>
      </View>

      {active ? (
        <View style={styles.cardActions}>
          <Pressable
            onPress={onEdit}
            disabled={busy}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.editButton,
              pressed && styles.pressed,
              busy && styles.disabled,
            ]}
          >
            <Ionicons
              name="create-outline"
              size={17}
              color={C.blue}
            />

            <Text style={styles.editButtonText}>
              Edit Akun
            </Text>
          </Pressable>

          <Pressable
            onPress={onDeactivate}
            disabled={busy}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.deactivateButton,
              pressed && styles.pressed,
              busy && styles.disabled,
            ]}
          >
            <Ionicons
              name="ban-outline"
              size={17}
              color={C.red}
            />

            <Text style={styles.deactivateText}>
              Nonaktifkan
            </Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.inactiveNotice}>
          <Ionicons
            name="lock-closed-outline"
            size={17}
            color={C.muted}
          />

          <Text style={styles.inactiveNoticeText}>
            Akun ini telah dinonaktifkan.
          </Text>
        </View>
      )}
    </View>
  );
}

// ==================== MAIN SCREEN ====================

export default function KelolaAkunGuruScreen() {
  const toast = useToast();

  const [teachers, setTeachers] =
    useState<TeacherRecord[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [filter, setFilter] =
    useState<AccountFilter>("Semua");

  const [formVisible, setFormVisible] =
    useState(false);

  const [formMode, setFormMode] =
    useState<"add" | "edit">("add");

  const [editing, setEditing] =
    useState<Teacher | null>(null);

  const [deleting, setDeleting] =
    useState<TeacherRecord | null>(null);

  const loadSequence = useRef(0);
  const mutationLock = useRef(false);

  // ==================== FETCH TEACHERS ====================

  const fetchTeachers = useCallback(
    async (silent = false) => {
      const request =
        ++loadSequence.current;

      if (!silent) {
        setLoading(true);
      }

      setErrorMessage("");

      try {
        const { data, error } =
          await supabase
            .from("users")
            .select(
              "id, nama, nip, email, is_active"
            )
            .eq("role", "guru")
            .order("nama", {
              ascending: true,
            });

        if (error) throw error;

        const formatted: TeacherRecord[] =
          (data ?? []).map((item) => ({
            id: String(item.id),
            nama: String(item.nama ?? ""),
            nip: String(item.nip ?? ""),
            email: String(item.email ?? ""),
            is_active:
              item.is_active === true,
          }));

        if (
          request !== loadSequence.current
        ) {
          return;
        }

        setTeachers(formatted);
        setErrorMessage("");
      } catch (error: unknown) {
        if (
          request !== loadSequence.current
        ) {
          return;
        }

        console.error(
          "Gagal mengambil akun Guru:",
          error
        );

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal mengambil daftar akun Guru."
        );
      } finally {
        if (
          request === loadSequence.current
        ) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    []
  );

  // ==================== FOCUS & REALTIME ====================

  useFocusEffect(
    useCallback(() => {
      fetchTeachers();

      const channel = supabase
        .channel("laboran-akun-guru-realtime")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "users",
            body: {
              id: editing.id,
              nama: input.nama.trim(),
              nip: input.nip.trim(),
              email: input.email.trim().toLowerCase(),
              password: input.password,
            },
          },
          () => fetchTeachers(true)
        )
        .subscribe();

      return () => {
        loadSequence.current += 1;
        supabase.removeChannel(channel);
      };
    }, [fetchTeachers])
  );

  const refresh = () => {
    if (refreshing) return;

    setRefreshing(true);
    fetchTeachers(true);
  };

  // ==================== SUMMARY ====================

  const activeCount = useMemo(
    () =>
      teachers.filter(
        (teacher) => teacher.is_active
      ).length,
    [teachers]
  );

  const inactiveCount =
    teachers.length - activeCount;

  const visibleTeachers = useMemo(() => {
    const keyword =
      search.trim().toLowerCase();

    return teachers.filter((teacher) => {
      const matchesSearch =
        teacher.nama
          .toLowerCase()
          .includes(keyword) ||
        teacher.nip
          .toLowerCase()
          .includes(keyword) ||
        teacher.email
          .toLowerCase()
          .includes(keyword);

      const matchesStatus =
        filter === "Semua" ||
        (filter === "Aktif" &&
          teacher.is_active) ||
        (filter === "Nonaktif" &&
          !teacher.is_active);

      return (
        matchesSearch && matchesStatus
      );
    });
  }, [teachers, search, filter]);

  // ==================== FORM ACTIONS ====================

  const openAdd = () => {
    setFormMode("add");
    setEditing(null);
    setFormVisible(true);
  };

  const openEdit = (
    teacher: TeacherRecord
  ) => {
    if (!teacher.is_active) return;

    setFormMode("edit");
    setEditing(teacher);
    setFormVisible(true);
  };

  const handleSubmit = async (
    input: TeacherInput
  ) => {
    if (mutationLock.current) return;

    mutationLock.current = true;
    setSubmitting(true);

    try {
      const payload = {
        nama: input.nama.trim(),
        nip: input.nip.trim(),
        email: input.email
          .trim()
          .toLowerCase(),
        password: input.password,
      };

      if (formMode === "add") {
        // Pertahankan Edge Function asli.
        const { data, error } =
          await supabase.functions.invoke(
            "create-teacher",
            {
              body: payload,
            }
          );

        if (error) {
          throw new Error(
            await getEdgeErrorMessage(
              error,
              "Gagal membuat akun Guru."
            )
          );
        }

        if (data?.status !== "success") {
          throw new Error(
            data?.message ??
              "Gagal membuat akun Guru."
          );
        }

        setFormVisible(false);
        setEditing(null);

        toast.show(
          data.message ??
            "Akun Guru berhasil ditambahkan."
        );
      } else {
        if (!editing) {
          throw new Error(
            "Akun Guru yang akan diedit tidak ditemukan."
          );
        }

        // Pertahankan Edge Function asli.
        const { data, error } =
          await supabase.functions.invoke(
            "update-teacher",
            {
              body: {
  id: editing.id,
  nama: payload.nama,
  nip: payload.nip,
  email: payload.email,
  ...(input.password
    ? { password: input.password }
    : {}),
},
            }
          );

        if (error) {
          throw new Error(
            await getEdgeErrorMessage(
              error,
              "Gagal memperbarui akun Guru."
            )
          );
        }

        if (!data?.data?.id) {
          throw new Error(
            data?.message ??
              "Gagal memperbarui akun Guru."
          );
        }

        setFormVisible(false);
        setEditing(null);

        toast.show(
          data.message ??
            "Akun Guru berhasil diperbarui."
        );
      }

      await fetchTeachers(true);
    } catch (error: unknown) {
      console.error(
        "Gagal menyimpan akun Guru:",
        error
      );

      toast.show(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan akun Guru."
      );

      // Agar modal dapat menangkap error
      // jika TeacherFormModal mendukung async.
      throw error;
    } finally {
      mutationLock.current = false;
      setSubmitting(false);
    }
  };

  // ==================== DEACTIVATE ACCOUNT ====================

  const handleConfirmDelete = async () => {
    if (
      !deleting ||
      mutationLock.current
    ) {
      return;
    }

    mutationLock.current = true;
    setSubmitting(true);

    try {
      // Nama Edge Function tetap delete-teacher,
      // mengikuti implementasi proyek.
      const { data, error } =
        await supabase.functions.invoke(
          "delete-teacher",
          {
            body: {
              id: deleting.id,
            },
          }
        );

      if (error) {
        throw new Error(
          await getEdgeErrorMessage(
            error,
            "Gagal menonaktifkan akun Guru."
          )
        );
      }

      if (!data?.data?.id) {
        throw new Error(
          data?.message ??
            "Gagal menonaktifkan akun Guru."
        );
      }

      setDeleting(null);

      toast.show(
        data.message ??
          "Akun Guru berhasil dinonaktifkan."
      );

      await fetchTeachers(true);
    } catch (error: unknown) {
      console.error(
        "Gagal menonaktifkan akun Guru:",
        error
      );

      toast.show(
        error instanceof Error
          ? error.message
          : "Gagal menonaktifkan akun Guru."
      );
    } finally {
      mutationLock.current = false;
      setSubmitting(false);
    }
  };

  // ==================== RENDER ====================

  return (
    <LaboranScreenLayout
      title="Kelola Akun Guru"
      description="Kelola identitas dan akses akun guru"
      icon="account-multiple"
      activeRoute="AkunGuru"
      toastMessage={toast.message}
    >
      {/* HERO */}
      <View style={styles.hero}>
        <View style={styles.heroCircleOne} />
        <View style={styles.heroCircleTwo} />

        <View style={styles.heroTop}>
          <View style={styles.heroIcon}>
            <Ionicons
              name="people-outline"
              size={28}
              color={C.white}
            />
          </View>

          <Ionicons
            name="shield-checkmark-outline"
            size={25}
            color="#BFD7FF"
          />
        </View>

        <Text style={styles.heroTitle}>
          Kelola akun guru
          {"\n"}
          lebih mudah.
        </Text>

        <Text style={styles.heroDescription}>
          Tambahkan akun baru, perbarui
          informasi guru, dan kelola
          status akses aplikasi.
        </Text>

        <Pressable
          onPress={openAdd}
          disabled={submitting}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.heroButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name="person-add-outline"
            size={20}
            color={C.navy}
          />

          <Text style={styles.heroButtonText}>
            Tambah Akun Guru
          </Text>

          <Ionicons
            name="arrow-forward"
            size={18}
            color={C.navy}
          />
        </Pressable>
      </View>

      {/* SUMMARY */}
      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <View style={styles.sectionAccent} />

          <Text style={styles.sectionTitle}>
            Ringkasan Akun
          </Text>
        </View>

        <Text style={styles.sectionDescription}>
          Jumlah akun guru yang terbaca
          dari database.
        </Text>

        <View style={styles.statGrid}>
          <StatCard
            label="Total Akun"
            value={teachers.length}
            icon="people-outline"
            tint="#E8EFFF"
            foreground={C.blue}
          />

          <StatCard
            label="Akun Aktif"
            value={activeCount}
            icon="checkmark-circle-outline"
            tint="#E1F7EB"
            foreground={C.green}
          />

          <StatCard
            label="Akun Nonaktif"
            value={inactiveCount}
            icon="close-circle-outline"
            tint="#FFE8E8"
            foreground={C.red}
          />
        </View>
      </View>

      {/* TEACHER LIST */}
      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <View
            style={[
              styles.sectionAccent,
              { backgroundColor: C.cyan },
            ]}
          />

          <Text style={styles.sectionTitle}>
            Daftar Akun Guru
          </Text>
        </View>

        <Text style={styles.sectionDescription}>
          Cari dan kelola informasi akun
          guru yang terdaftar.
        </Text>

        {/* SEARCH */}
        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={20}
            color={C.muted}
          />

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Cari nama, NIP, atau email..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="Cari akun guru"
          />

          {!!search && (
            <Pressable
              onPress={() => setSearch("")}
              accessibilityRole="button"
              accessibilityLabel="Hapus pencarian"
            >
              <Ionicons
                name="close-circle"
                size={19}
                color={C.muted}
              />
            </Pressable>
          )}
        </View>

        {/* STATUS FILTER */}
        <View style={styles.filterRow}>
          {FILTERS.map((item) => {
            const selected =
              filter === item;

            return (
              <Pressable
                key={item}
                onPress={() => setFilter(item)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                style={[
                  styles.filterChip,
                  selected &&
                    styles.filterChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    selected &&
                      styles.filterTextActive,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* COUNT + REFRESH */}
        <View style={styles.resultRow}>
          <Text style={styles.resultText}>
            {visibleTeachers.length} akun ditemukan
          </Text>

          <Pressable
            onPress={refresh}
            disabled={refreshing}
            accessibilityRole="button"
            accessibilityLabel="Muat ulang akun guru"
            style={styles.refreshButton}
          >
            {refreshing ? (
              <ActivityIndicator
                size="small"
                color={C.blue}
              />
            ) : (
              <Ionicons
                name="refresh-outline"
                size={20}
                color={C.blue}
              />
            )}
          </Pressable>
        </View>

        {/* LOADING */}
        {loading ? (
          <View style={styles.stateCard}>
            <ActivityIndicator
              size="large"
              color={C.blue}
            />

            <Text style={styles.stateText}>
              Memuat daftar akun Guru...
            </Text>
          </View>
        ) : errorMessage ? (
          <View style={styles.stateCard}>
            <Ionicons
              name="alert-circle-outline"
              size={34}
              color={C.red}
            />

            <Text style={styles.stateTitle}>
              Gagal Memuat Akun
            </Text>

            <Text style={styles.stateText}>
              {errorMessage}
            </Text>

            <Pressable
              onPress={() =>
                fetchTeachers()
              }
              style={styles.retryButton}
            >
              <Text style={styles.retryText}>
                Coba Lagi
              </Text>
            </Pressable>
          </View>
        ) : visibleTeachers.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="people-outline"
                size={30}
                color={C.blue}
              />
            </View>

            <Text style={styles.emptyTitle}>
              {teachers.length === 0
                ? "Belum ada akun Guru"
                : "Akun tidak ditemukan"}
            </Text>

            <Text style={styles.emptyDescription}>
              {teachers.length === 0
                ? "Gunakan Tambah Akun Guru untuk membuat akun pertama."
                : "Coba ubah kata kunci pencarian atau filter status."}
            </Text>
          </View>
        ) : (
          <View style={styles.teacherGrid}>
            {visibleTeachers.map((teacher) => (
              <View
                key={teacher.id}
                style={styles.teacherGridItem}
              >
                <TeacherAccountCard
                  teacher={teacher}
                  busy={submitting}
                  onEdit={() =>
                    openEdit(teacher)
                  }
                  onDeactivate={() =>
                    setDeleting(teacher)
                  }
                />
              </View>
            ))}
          </View>
        )}
      </View>

      {/* FORM GURU */}
      <TeacherFormModal
        visible={formVisible}
        mode={formMode}
        initial={editing}
        allTeachers={teachers}
        onClose={() => {
          if (!submitting) {
            setFormVisible(false);
          }
        }}
        onSubmit={handleSubmit}
      />

      {/* NONAKTIFKAN GURU */}
      <ConfirmDialog
        visible={deleting !== null}
        title="Nonaktifkan Akun Guru?"
        message={
          submitting
            ? "Sedang memproses perubahan akun..."
            : `Yakin ingin menonaktifkan akun "${deleting?.nama ?? ""}"? Guru tersebut tidak dapat login setelah akun dinonaktifkan.`
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!submitting) {
            setDeleting(null);
          }
        }}
      />
    </LaboranScreenLayout>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.78,
  },

  disabled: {
    opacity: 0.5,
  },

  section: {
    marginTop: 28,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  sectionAccent: {
    width: 4,
    height: 22,
    borderRadius: 5,
    backgroundColor: C.blue,
  },

  sectionTitle: {
    color: C.heading,
    fontSize: 18,
    fontWeight: "800",
  },

  sectionDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
    marginBottom: 16,
  },

  // HERO
  hero: {
    backgroundColor: C.navy,
    borderRadius: 24,
    padding: 21,
    overflow: "hidden",
  },

  heroCircleOne: {
    position: "absolute",
    width: 170,
    height: 170,
    borderRadius: 85,
    top: -80,
    right: -65,
    backgroundColor:
      "rgba(93,160,255,0.22)",
  },

  heroCircleTwo: {
    position: "absolute",
    width: 125,
    height: 125,
    borderRadius: 63,
    bottom: -72,
    left: -50,
    backgroundColor:
      "rgba(55,201,208,0.15)",
  },

  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  heroIcon: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor:
      "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },

  heroTitle: {
    color: C.white,
    fontSize: 25,
    fontWeight: "900",
    lineHeight: 33,
  },

  heroDescription: {
    color: "#D4E3FF",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 11,
    marginBottom: 20,
  },

  heroButton: {
    backgroundColor: C.white,
    borderRadius: 13,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  heroButtonText: {
    color: C.navy,
    fontSize: 12,
    fontWeight: "800",
  },

  // STATISTICS
  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 11,
  },

  statCard: {
    width: "47%",
    flexGrow: 1,
    minHeight: 132,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.white,
  },

  statIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  statValue: {
    color: C.heading,
    fontSize: 25,
    fontWeight: "900",
  },

  statLabel: {
    color: C.body,
    fontSize: 11,
    fontWeight: "600",
    lineHeight: 16,
    marginTop: 5,
  },

  // SEARCH
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    paddingHorizontal: 13,
    minHeight: 51,
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    color: C.heading,
    fontSize: 13,
    paddingVertical: 10,
    outlineWidth: 0,
  },

  // FILTERS
  filterRow: {
    flexDirection: "row",
    gap: 9,
    marginTop: 14,
    marginBottom: 14,
    flexWrap: "wrap",
  },

  filterChip: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 11,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
  },

  filterChipActive: {
    backgroundColor: C.blue,
    borderColor: C.blue,
  },

  filterText: {
    color: C.muted,
    fontSize: 12,
    fontWeight: "700",
  },

  filterTextActive: {
    color: C.white,
  },

  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 13,
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },

  resultText: {
    color: C.body,
    fontSize: 12,
    fontWeight: "700",
  },

  refreshButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8EFFF",
  },

  // TEACHER GRID
  teacherGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  teacherGridItem: {
    width: "100%",
    minWidth: 0,
  },

  // TEACHER CARD
  teacherCard: {
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.white,
    borderRadius: 19,
    padding: 15,
  },

  teacherTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#E8EFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarInactive: {
    backgroundColor: "#EDF1F5",
  },

  avatarText: {
    color: C.blue,
    fontSize: 17,
    fontWeight: "900",
  },

  avatarTextInactive: {
    color: C.muted,
  },

  teacherIdentity: {
    flex: 1,
  },

  teacherName: {
    color: C.heading,
    fontSize: 15,
    fontWeight: "800",
    lineHeight: 21,
  },

  teacherRole: {
    color: C.muted,
    fontSize: 11,
    marginTop: 5,
  },

  statusRow: {
    flexDirection: "row",
    marginTop: 13,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },

  statusActive: {
    backgroundColor: "#E1F7EB",
  },

  statusInactive: {
    backgroundColor: "#FFE8E8",
  },

  statusText: {
    fontSize: 10,
    fontWeight: "800",
  },

  divider: {
    height: 1,
    backgroundColor: "#EDF1F7",
    marginVertical: 14,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
    marginBottom: 14,
  },

  infoArea: {
    flex: 1,
  },

  infoLabel: {
    color: C.muted,
    fontSize: 10,
    marginBottom: 4,
  },

  infoValue: {
    color: C.heading,
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 18,
  },

  cardActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 5,
  },

  editButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: "#E8EFFF",
  },

  editButtonText: {
    color: C.blue,
    fontSize: 11,
    fontWeight: "800",
  },

  deactivateButton: {
    flex: 1.1,
    minHeight: 44,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: "#FFE8E8",
  },

  deactivateText: {
    color: C.red,
    fontSize: 11,
    fontWeight: "800",
  },

  inactiveNotice: {
    minHeight: 41,
    borderRadius: 11,
    backgroundColor: "#F1F5F9",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 10,
    marginTop: 4,
  },

  inactiveNoticeText: {
    color: C.muted,
    fontSize: 11,
    fontWeight: "700",
  },

  // LOADING / EMPTY / ERROR
  stateCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
  },

  stateTitle: {
    color: C.heading,
    fontSize: 15,
    fontWeight: "800",
    marginTop: 13,
  },

  stateText: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 11,
  },

  retryButton: {
    backgroundColor: C.blue,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 13,
    marginTop: 17,
  },

  retryText: {
    color: C.white,
    fontSize: 12,
    fontWeight: "800",
  },

  emptyCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
  },

  emptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 20,
    backgroundColor: "#E8EFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    color: C.heading,
    fontSize: 15,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 14,
  },

  emptyDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 8,
  },
});
