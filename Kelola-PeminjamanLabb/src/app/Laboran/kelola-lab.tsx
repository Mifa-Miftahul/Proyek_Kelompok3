
import React, {
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import {
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";

import { useFocusEffect } from "expo-router";

import LaboranScreenLayout from "@/components/Organisms/LaboranScreenLayout";

import LabFormModal, {
  type Lab,
  type LabInput,
} from "@/components/Organisms/LabFormModal";

import EquipmentFormModal, {
  type EquipmentInput,
} from "@/components/Organisms/EquipmentFormModal";

import type {
  Equipment,
} from "@/components/Molecules/EquipmentRow";

import ConfirmDialog from "@/components/Molecules/ConfirmDialog";
import { useToast } from "@/components/Molecules/Toast";

import { supabase } from "../../lib/supabase";

// ==================== COLORS ====================

const C = {
  navy: "#173B91",
  blue: "#2859D8",
  cyan: "#0F9488",
  white: "#FFFFFF",
  bg: "#F0F4FC",
  heading: "#132445",
  body: "#43536A",
  muted: "#74829A",
  border: "#E2E9F5",
  green: "#168452",
  amber: "#B7791F",
  red: "#CE4653",
};

type IoniconName =
  React.ComponentProps<typeof Ionicons>["name"];

type MaterialIconName =
  React.ComponentProps<
    typeof MaterialCommunityIcons
  >["name"];

type LabRow = {
  id_lab: number;
  nama_lab: string;
  laboran: string | null;
  ruangan: string | null;
  kapasitas: number | null;
  status: string | null;
  icon: string | null;
};

type EquipmentRowData = {
  id_perangkat: number;
  id_lab: number;
  nama_perangkat: string;
  jumlah: number | null;
};

function getLabStatus(value: string) {
  const status = value.trim().toLowerCase();

  if (
    status === "tersedia" ||
    status === "available"
  ) {
    return {
      label: "Tersedia",
      color: C.green,
      background: "#E1F7EB",
    };
  }

  if (
    status === "dipakai" ||
    status === "occupied"
  ) {
    return {
      label: "Dipakai",
      color: C.amber,
      background: "#FFF3DF",
    };
  }

  return {
    label: value || "Tidak diketahui",
    color: C.body,
    background: "#EEF2F7",
  };
}

// ==================== STAT CARD ====================

function StatCard({
  value,
  label,
  icon,
  tint,
  foreground,
}: {
  value: number;
  label: string;
  icon: IoniconName;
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

// ==================== SECTION TITLE ====================

function SectionHeading({
  title,
  description,
  teal = false,
}: {
  title: string;
  description?: string;
  teal?: boolean;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitleRow}>
        <View
          style={[
            styles.sectionAccent,
            teal && {
              backgroundColor: C.cyan,
            },
          ]}
        />

        <Text style={styles.sectionTitle}>
          {title}
        </Text>
      </View>

      {!!description && (
        <Text style={styles.sectionDescription}>
          {description}
        </Text>
      )}
    </View>
  );
}

// ==================== LAB CHOICE ====================

function LabChoice({
  lab,
  selected,
  onPress,
}: {
  lab: Lab;
  selected: boolean;
  onPress: () => void;
}) {
  const status = getLabStatus(
    String(lab.status)
  );

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Pilih ${lab.name}`}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.labChoice,
        selected && styles.labChoiceSelected,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.labChoiceTop}>
        <View style={styles.labIcon}>
          <MaterialCommunityIcons
            name={
              (lab.icon ||
                "monitor") as MaterialIconName
            }
            size={25}
            color={C.blue}
          />
        </View>

        <Ionicons
          name={
            selected
              ? "checkmark-circle"
              : "ellipse-outline"
          }
          size={22}
          color={
            selected ? C.blue : "#CBD5E1"
          }
        />
      </View>

      <Text
        style={styles.labChoiceTitle}
        numberOfLines={2}
      >
        {lab.name}
      </Text>

      <View style={styles.labChoiceRoomRow}>
        <Ionicons
          name="location-outline"
          size={14}
          color={C.muted}
        />

        <Text
          style={styles.labChoiceRoom}
          numberOfLines={1}
        >
          {lab.room || "-"}
        </Text>
      </View>

      <View style={styles.labChoiceBottom}>
        <View
          style={[
            styles.labStatusBadge,
            {
              backgroundColor:
                status.background,
            },
          ]}
        >
          <Text
            style={[
              styles.labStatusText,
              { color: status.color },
            ]}
          >
            {status.label}
          </Text>
        </View>

        <Text style={styles.labEquipmentCount}>
          {lab.perangkat.length} jenis
        </Text>
      </View>
    </Pressable>
  );
}

// ==================== INFO ROW ====================

function DetailRow({
  icon,
  label,
  value,
  last = false,
}: {
  icon: IoniconName;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View
      style={[
        styles.detailRow,
        !last && styles.detailRowBorder,
      ]}
    >
      <View style={styles.detailRowIcon}>
        <Ionicons
          name={icon}
          size={19}
          color={C.blue}
        />
      </View>

      <View style={styles.detailRowText}>
        <Text style={styles.detailLabel}>
          {label}
        </Text>

        <Text style={styles.detailValue}>
          {value || "-"}
        </Text>
      </View>
    </View>
  );
}

// ==================== EQUIPMENT CARD ====================

function EquipmentCard({
  item,
  onEdit,
  onDelete,
}: {
  item: Equipment;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <View style={styles.equipmentCard}>
      <View style={styles.equipmentTop}>
        <View style={styles.equipmentIcon}>
          <Ionicons
            name="hardware-chip-outline"
            size={22}
            color={C.blue}
          />
        </View>

        <View style={styles.equipmentInfo}>
          <Text
            style={styles.equipmentName}
            numberOfLines={2}
          >
            {item.nama}
          </Text>

          <Text style={styles.equipmentId}>
            PRK-{item.id}
          </Text>
        </View>

        <View style={styles.quantityBadge}>
          <Text style={styles.quantityNumber}>
            {item.jumlah}
          </Text>

          <Text style={styles.quantityLabel}>
            unit
          </Text>
        </View>
      </View>

      <View style={styles.equipmentActions}>
        <Pressable
          onPress={onEdit}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${item.nama}`}
          style={({ pressed }) => [
            styles.equipmentEditButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name="create-outline"
            size={16}
            color={C.blue}
          />

          <Text style={styles.equipmentEditText}>
            Edit
          </Text>
        </Pressable>

        <Pressable
          onPress={onDelete}
          accessibilityRole="button"
          accessibilityLabel={`Hapus ${item.nama}`}
          style={({ pressed }) => [
            styles.equipmentDeleteButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name="trash-outline"
            size={16}
            color={C.red}
          />

          <Text style={styles.equipmentDeleteText}>
            Hapus
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

// ==================== MAIN SCREEN ====================

export default function KelolaDetailLabScreen() {
  const toast = useToast();

  const { width } = useWindowDimensions();
  const wide = width >= 768;

  const [labs, setLabs] =
    useState<Lab[]>([]);

  const [selectedLabId, setSelectedLabId] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [labFormVisible, setLabFormVisible] =
    useState(false);

  const [labFormMode, setLabFormMode] =
    useState<"add" | "edit">("add");

  const [deletingLab, setDeletingLab] =
    useState<Lab | null>(null);

  const [eqFormVisible, setEqFormVisible] =
    useState(false);

  const [eqFormMode, setEqFormMode] =
    useState<"add" | "edit">("add");

  const [editingEq, setEditingEq] =
    useState<Equipment | null>(null);

  const [deletingEq, setDeletingEq] =
    useState<Equipment | null>(null);

  const [mutating, setMutating] =
    useState(false);

  const mutationLock = useRef(false);
  const loadSequence = useRef(0);

  // ==================== DERIVED DATA ====================

  const selectedLab = useMemo(
    () =>
      labs.find(
        (lab) => lab.id === selectedLabId
      ) ?? null,
    [labs, selectedLabId]
  );

  const totalUnits = useMemo(
    () =>
      labs.reduce(
        (total, lab) =>
          total +
          lab.perangkat.reduce(
            (sum, item) =>
              sum + Number(item.jumlah || 0),
            0
          ),
        0
      ),
    [labs]
  );

  const selectedUnits = selectedLab
    ? selectedLab.perangkat.reduce(
        (sum, item) =>
          sum + Number(item.jumlah || 0),
        0
      )
    : 0;

  const availableCount = labs.filter(
    (lab) =>
      getLabStatus(
        String(lab.status)
      ).label === "Tersedia"
  ).length;

  const occupiedCount = labs.filter(
    (lab) =>
      getLabStatus(
        String(lab.status)
      ).label === "Dipakai"
  ).length;

  // ==================== LOAD SUPABASE ====================

  const fetchLabs = useCallback(
    async (silent = false) => {
      const sequence =
        ++loadSequence.current;

      if (!silent) {
        setLoading(true);
      }

      setErrorMessage("");

      try {
        const [
          labResult,
          equipmentResult,
        ] = await Promise.all([
          supabase
            .from("laboratorium")
            .select(
              `
              id_lab,
              nama_lab,
              laboran,
              ruangan,
              kapasitas,
              status,
              icon
              `
            )
            .order("id_lab", {
              ascending: true,
            }),

          supabase
            .from("perangkat")
            .select(
              `
              id_perangkat,
              id_lab,
              nama_perangkat,
              jumlah
              `
            )
            .order("id_perangkat", {
              ascending: true,
            }),
        ]);

        if (labResult.error) {
          throw labResult.error;
        }

        if (equipmentResult.error) {
          throw equipmentResult.error;
        }

        const labRows =
          (labResult.data ?? []) as LabRow[];

        const equipmentRows =
          (equipmentResult.data ??
            []) as EquipmentRowData[];

        const formattedLabs: Lab[] =
          labRows.map((lab) => {
            const equipment: Equipment[] =
              equipmentRows
                .filter(
                  (item) =>
                    String(item.id_lab) ===
                    String(lab.id_lab)
                )
                .map((item) => ({
                  id: String(
                    item.id_perangkat
                  ),
                  nama: item.nama_perangkat,
                  jumlah: Number(
                    item.jumlah ?? 0
                  ),
                }));

            const normalizedStatus =
              lab.status === "Available"
                ? "Tersedia"
                : lab.status === "Occupied"
                ? "Dipakai"
                : lab.status || "Tersedia";

            return {
              id: String(lab.id_lab),
              name: lab.nama_lab,
              laboran: lab.laboran ?? "",
              room: lab.ruangan ?? "",
              kapasitas: Number(
                lab.kapasitas ?? 0
              ),
              status:
                normalizedStatus as Lab["status"],
              icon: (
                lab.icon || "monitor"
              ) as Lab["icon"],
              perangkat: equipment,
            };
          });

        if (
          sequence !== loadSequence.current
        ) {
          return;
        }

        setLabs(formattedLabs);

        setSelectedLabId((previous) => {
          const exists =
            formattedLabs.some(
              (lab) => lab.id === previous
            );

          return exists
            ? previous
            : formattedLabs[0]?.id ?? "";
        });

        setErrorMessage("");
      } catch (error: unknown) {
        if (
          sequence !== loadSequence.current
        ) {
          return;
        }

        console.error(
          "Gagal mengambil data Detail Lab:",
          error
        );

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal mengambil data laboratorium."
        );
      } finally {
        if (
          sequence === loadSequence.current
        ) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    []
  );

  // ==================== REALTIME ====================

  useFocusEffect(
    useCallback(() => {
      fetchLabs();

      const channel = supabase
        .channel("kelola-lab-realtime")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "laboratorium",
          },
          () => fetchLabs(true)
        )
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "perangkat",
          },
          () => fetchLabs(true)
        )
        .subscribe();

      return () => {
        loadSequence.current += 1;
        supabase.removeChannel(channel);
      };
    }, [fetchLabs])
  );

  const refresh = () => {
    if (refreshing) return;

    setRefreshing(true);
    fetchLabs(true);
  };

  // ==================== MUTATION HELPER ====================

  const beginMutation = () => {
    if (mutationLock.current) {
      return false;
    }

    mutationLock.current = true;
    setMutating(true);
    return true;
  };

  const endMutation = () => {
    mutationLock.current = false;
    setMutating(false);
  };

  const showError = (
    context: string,
    error: unknown
  ) => {
    console.error(context, error);

    toast.show(
      error instanceof Error
        ? error.message
        : context
    );
  };

  // ==================== LAB CRUD ====================

  const openAddLab = () => {
    setLabFormMode("add");
    setLabFormVisible(true);
  };

  const openEditLab = () => {
    if (!selectedLab) return;

    setLabFormMode("edit");
    setLabFormVisible(true);
  };

  const handleSubmitLab = async (
    input: LabInput
  ) => {
    if (!beginMutation()) return;

    try {
      const payload = {
        nama_lab: input.name.trim(),
        laboran: input.laboran.trim(),
        ruangan: input.room.trim(),
        kapasitas: Number(
          input.kapasitas
        ),
        status: input.status,
      };

      if (labFormMode === "add") {
        const { data, error } =
          await supabase
            .from("laboratorium")
            .insert({
              ...payload,
              icon: "monitor",
            })
            .select("id_lab")
            .single();

        if (error) throw error;

        await fetchLabs(true);
        setSelectedLabId(
          String(data.id_lab)
        );

        toast.show(
          "Laboratorium berhasil ditambahkan"
        );
      } else {
        if (!selectedLab) {
          throw new Error(
            "Pilih laboratorium yang ingin diedit."
          );
        }

        const { data, error } =
          await supabase
            .from("laboratorium")
            .update(payload)
            .eq(
              "id_lab",
              Number(selectedLab.id)
            )
            .select("id_lab")
            .maybeSingle();

        if (error) throw error;

        if (!data) {
          throw new Error(
            "Laboratorium tidak ditemukan atau izin edit ditolak."
          );
        }

        await fetchLabs(true);

        toast.show(
          "Informasi laboratorium berhasil diperbarui"
        );
      }

      setLabFormVisible(false);
    } catch (error: unknown) {
      showError(
        "Gagal menyimpan laboratorium.",
        error
      );
    } finally {
      endMutation();
    }
  };

  // ==================== DELETE LAB ====================

  const handleDeleteLab = async () => {
    if (
      !deletingLab ||
      !beginMutation()
    ) {
      return;
    }

    try {
      const labId =
        Number(deletingLab.id);

      // Cegah penghapusan lab yang masih
      // mempunyai jadwal atau peminjaman.
      const [
        jadwalResult,
        peminjamanResult,
      ] = await Promise.all([
        supabase
          .from("jadwal_lab")
          .select("id_jadwal", {
            count: "exact",
            head: true,
          })
          .eq("id_lab", labId),

        supabase
          .from("peminjaman")
          .select("id_peminjaman", {
            count: "exact",
            head: true,
          })
          .eq("id_lab", labId),
      ]);

      if (jadwalResult.error) {
        throw jadwalResult.error;
      }

      if (peminjamanResult.error) {
        throw peminjamanResult.error;
      }

      const jumlahJadwal =
        jadwalResult.count ?? 0;

      const jumlahPeminjaman =
        peminjamanResult.count ?? 0;

      if (
        jumlahJadwal > 0 ||
        jumlahPeminjaman > 0
      ) {
        throw new Error(
          "Laboratorium tidak dapat dihapus " +
          "karena masih memiliki " +
          `${jumlahJadwal} jadwal dan ` +
          `${jumlahPeminjaman} peminjaman.`
        );
      }

      // Jangan hapus perangkat terlebih dahulu.
      // Biarkan relasi FK database menentukan
      // apakah penghapusan parent diizinkan.
      const { data, error } =
        await supabase
          .from("laboratorium")
          .delete()
          .eq("id_lab", labId)
          .select("id_lab")
          .maybeSingle();

      if (error) throw error;

      if (!data) {
        throw new Error(
          "Laboratorium tidak ditemukan atau izin hapus ditolak."
        );
      }

      setDeletingLab(null);

      await fetchLabs(true);

      toast.show(
        "Laboratorium berhasil dihapus"
      );
    } catch (error: unknown) {
      showError(
        "Gagal menghapus laboratorium.",
        error
      );
    } finally {
      endMutation();
    }
  };

  // ==================== EQUIPMENT CRUD ====================

  const openAddEquipment = () => {
    if (!selectedLab) return;

    setEqFormMode("add");
    setEditingEq(null);
    setEqFormVisible(true);
  };

  const openEditEquipment = (
    item: Equipment
  ) => {
    setEqFormMode("edit");
    setEditingEq(item);
    setEqFormVisible(true);
  };

  const handleSubmitEquipment = async (
    input: EquipmentInput
  ) => {
    if (!selectedLab || !beginMutation()) {
      return;
    }

    try {
      const payload = {
        nama_perangkat: input.nama.trim(),
        jumlah: Number(input.jumlah),
      };

      if (eqFormMode === "add") {
        const { data, error } =
          await supabase
            .from("perangkat")
            .insert({
              ...payload,
              id_lab: Number(
                selectedLab.id
              ),
            })
            .select("id_perangkat")
            .single();

        if (error) throw error;

        if (!data) {
          throw new Error(
            "Perangkat gagal ditambahkan."
          );
        }

        toast.show(
          "Perangkat berhasil ditambahkan"
        );
      } else {
        if (!editingEq) {
          throw new Error(
            "Pilih perangkat yang akan diedit."
          );
        }

        const { data, error } =
          await supabase
            .from("perangkat")
            .update(payload)
            .eq(
              "id_perangkat",
              Number(editingEq.id)
            )
            .eq(
              "id_lab",
              Number(selectedLab.id)
            )
            .select("id_perangkat")
            .maybeSingle();

        if (error) throw error;

        if (!data) {
          throw new Error(
            "Perangkat tidak ditemukan atau izin edit ditolak."
          );
        }

        toast.show(
          "Perangkat berhasil diperbarui"
        );
      }

      setEqFormVisible(false);
      setEditingEq(null);

      await fetchLabs(true);
    } catch (error: unknown) {
      showError(
        "Gagal menyimpan perangkat.",
        error
      );
    } finally {
      endMutation();
    }
  };

  // ==================== DELETE EQUIPMENT ====================

  const handleDeleteEquipment =
    async () => {
      if (
        !selectedLab ||
        !deletingEq ||
        !beginMutation()
      ) {
        return;
      }

      try {
        const { data, error } =
          await supabase
            .from("perangkat")
            .delete()
            .eq(
              "id_perangkat",
              Number(deletingEq.id)
            )
            .eq(
              "id_lab",
              Number(selectedLab.id)
            )
            .select("id_perangkat")
            .maybeSingle();

        if (error) throw error;

        if (!data) {
          throw new Error(
            "Perangkat tidak ditemukan atau izin hapus ditolak."
          );
        }

        setDeletingEq(null);

        await fetchLabs(true);

        toast.show(
          "Perangkat berhasil dihapus"
        );
      } catch (error: unknown) {
        showError(
          "Gagal menghapus perangkat.",
          error
        );
      } finally {
        endMutation();
      }
    };

  // ==================== RENDER ====================

  return (
    <LaboranScreenLayout
      title="Kelola Detail Lab"
      description="Kelola fasilitas dan perangkat laboratorium"
      icon="monitor-edit"
      activeRoute="KelolaLab"
      toastMessage={toast.message}
    >
      {/* HERO */}
      <View style={styles.hero}>
        <View style={styles.heroCircleOne} />
        <View style={styles.heroCircleTwo} />

        <View style={styles.heroTop}>
          <View style={styles.heroIcon}>
            <MaterialCommunityIcons
              name="monitor-dashboard"
              size={27}
              color={C.white}
            />
          </View>

          <Ionicons
            name="settings-outline"
            size={23}
            color="#BFD7FF"
          />
        </View>

        <Text style={styles.heroTitle}>
          Semua lab,
          {"\n"}
          satu pengelolaan.
        </Text>

        <Text style={styles.heroDescription}>
          Pantau ruang laboratorium,
          kapasitas, dan ketersediaan
          perangkat dengan lebih mudah.
        </Text>

        <Pressable
          onPress={openAddLab}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.heroButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name="add-circle-outline"
            size={20}
            color={C.navy}
          />

          <Text style={styles.heroButtonText}>
            Tambah Laboratorium
          </Text>

          <Ionicons
            name="arrow-forward"
            size={18}
            color={C.navy}
          />
        </Pressable>
      </View>

      {/* LOADING / ERROR */}
      {loading ? (
        <View style={styles.stateCard}>
          <ActivityIndicator
            size="large"
            color={C.blue}
          />

          <Text style={styles.stateText}>
            Memuat data laboratorium...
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
            Gagal Memuat Laboratorium
          </Text>

          <Text style={styles.stateText}>
            {errorMessage}
          </Text>

          <Pressable
            onPress={() => fetchLabs()}
            style={styles.retryButton}
          >
            <Ionicons
              name="refresh-outline"
              size={18}
              color={C.white}
            />

            <Text style={styles.retryText}>
              Coba Lagi
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          {/* RINGKASAN */}
          <View style={styles.section}>
            <SectionHeading
              title="Ringkasan Laboratorium"
              description="Data fasilitas dan perangkat yang tercatat."
            />

            <View style={styles.statGrid}>
              <StatCard
                value={labs.length}
                label="Total Laboratorium"
                icon="business-outline"
                tint="#E8EFFF"
                foreground={C.blue}
              />

              <StatCard
                value={totalUnits}
                label="Total Unit Perangkat"
                icon="desktop-outline"
                tint="#EDE9FE"
                foreground="#7C3AED"
              />

              <StatCard
                value={availableCount}
                label="Lab Tersedia"
                icon="checkmark-circle-outline"
                tint="#E1F7EB"
                foreground={C.green}
              />

              <StatCard
                value={occupiedCount}
                label="Lab Dipakai"
                icon="time-outline"
                tint="#FFF3DF"
                foreground={C.amber}
              />
            </View>
          </View>

          {/* DAFTAR LAB */}
          <View style={styles.section}>
            <SectionHeading
              title="Daftar Laboratorium"
              description="Pilih laboratorium untuk melihat dan mengelola detailnya."
              teal
            />

            <View style={styles.sectionActionRow}>
              <Pressable
                onPress={openAddLab}
                style={styles.smallAddButton}
              >
                <Ionicons
                  name="add"
                  size={19}
                  color={C.blue}
                />

                <Text
                  style={styles.smallAddButtonText}
                >
                  Tambah Lab
                </Text>
              </Pressable>

              <Pressable
                onPress={refresh}
                disabled={refreshing}
                style={styles.refreshButton}
                accessibilityLabel="Muat ulang laboratorium"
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

            {labs.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons
                  name="business-outline"
                  size={34}
                  color={C.blue}
                />

                <Text style={styles.emptyTitle}>
                  Belum ada laboratorium
                </Text>

                <Text style={styles.emptyDescription}>
                  Gunakan tombol Tambah Lab
                  untuk membuat laboratorium pertama.
                </Text>
              </View>
            ) : wide ? (
              <View style={styles.labGrid}>
                {labs.map((lab) => (
                  <View
                    key={lab.id}
                    style={styles.labGridItem}
                  >
                    <LabChoice
                      lab={lab}
                      selected={
                        lab.id === selectedLabId
                      }
                      onPress={() =>
                        setSelectedLabId(lab.id)
                      }
                    />
                  </View>
                ))}
              </View>
            ) : (
              <ScrollView
                horizontal
                nestedScrollEnabled
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={
                  styles.labScrollContent
                }
              >
                {labs.map((lab) => (
                  <View
                    key={lab.id}
                    style={styles.labScrollItem}
                  >
                    <LabChoice
                      lab={lab}
                      selected={
                        lab.id === selectedLabId
                      }
                      onPress={() =>
                        setSelectedLabId(lab.id)
                      }
                    />
                  </View>
                ))}
              </ScrollView>
            )}
          </View>

          {/* DETAIL LAB TERPILIH */}
          {selectedLab && (
            <View style={styles.section}>
              <SectionHeading
                title="Detail Laboratorium"
                description="Informasi dan perangkat lab terpilih."
              />

              <View style={styles.selectedLabHeader}>
                <View style={styles.selectedLabIcon}>
                  <MaterialCommunityIcons
                    name={
                      (selectedLab.icon ||
                        "monitor") as MaterialIconName
                    }
                    size={25}
                    color={C.white}
                  />
                </View>

                <View style={styles.selectedLabText}>
                  <Text
                    style={styles.selectedLabName}
                  >
                    {selectedLab.name}
                  </Text>

                  <Text
                    style={styles.selectedLabRoom}
                  >
                    {selectedLab.room || "-"}
                  </Text>
                </View>
              </View>

              {/* INFORMASI */}
              <View style={styles.contentCard}>
                <View style={styles.cardTitleRow}>
                  <Ionicons
                    name="information-circle-outline"
                    size={20}
                    color={C.blue}
                  />

                  <Text style={styles.cardTitle}>
                    Informasi Laboratorium
                  </Text>
                </View>

                <DetailRow
                  icon="business-outline"
                  label="Nama Laboratorium"
                  value={selectedLab.name}
                />

                <DetailRow
                  icon="person-outline"
                  label="Laboran Penanggung Jawab"
                  value={selectedLab.laboran}
                />

                <DetailRow
                  icon="location-outline"
                  label="Ruang Laboratorium"
                  value={selectedLab.room}
                />

                <DetailRow
                  icon="people-outline"
                  label="Kapasitas"
                  value={`${selectedLab.kapasitas} siswa`}
                />

                <DetailRow
                  icon="checkmark-circle-outline"
                  label="Status Laboratorium"
                  value={
                    getLabStatus(
                      String(selectedLab.status)
                    ).label
                  }
                  last
                />

                <View style={styles.actionRow}>
                  <Pressable
                    onPress={openEditLab}
                    style={styles.editButton}
                  >
                    <Ionicons
                      name="create-outline"
                      size={17}
                      color={C.blue}
                    />

                    <Text style={styles.editText}>
                      Edit Lab
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() =>
                      setDeletingLab(selectedLab)
                    }
                    style={styles.deleteButton}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={17}
                      color={C.red}
                    />

                    <Text style={styles.deleteText}>
                      Hapus Lab
                    </Text>
                  </Pressable>
                </View>
              </View>

              {/* PERANGKAT */}
              <View style={styles.contentCard}>
                <View style={styles.deviceHeader}>
                  <View style={styles.deviceHeaderText}>
                    <View
                      style={styles.cardTitleRow}
                    >
                      <Ionicons
                        name="hardware-chip-outline"
                        size={20}
                        color={C.blue}
                      />

                      <Text
                        style={styles.cardTitle}
                      >
                        Daftar Perangkat
                      </Text>
                    </View>

                    <Text
                      style={styles.deviceSubtitle}
                    >
                      {selectedLab.perangkat.length} jenis
                      {" · "}
                      {selectedUnits} unit
                    </Text>
                  </View>
                </View>

                <Pressable
                  onPress={openAddEquipment}
                  style={({ pressed }) => [
                    styles.addEquipmentButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons
                    name="add-circle-outline"
                    size={20}
                    color={C.white}
                  />

                  <Text
                    style={styles.addEquipmentText}
                  >
                    Tambah Perangkat
                  </Text>

                  <Ionicons
                    name="arrow-forward"
                    size={18}
                    color={C.white}
                  />
                </Pressable>

                {selectedLab.perangkat.length ===
                0 ? (
                  <View
                    style={styles.deviceEmpty}
                  >
                    <Ionicons
                      name="hardware-chip-outline"
                      size={31}
                      color={C.muted}
                    />

                    <Text
                      style={styles.deviceEmptyTitle}
                    >
                      Belum ada perangkat
                    </Text>

                    <Text
                      style={styles.deviceEmptyText}
                    >
                      Tambahkan perangkat
                      untuk laboratorium ini.
                    </Text>
                  </View>
                ) : (
                  selectedLab.perangkat.map(
                    (item) => (
                      <EquipmentCard
                        key={item.id}
                        item={item}
                        onEdit={() =>
                          openEditEquipment(item)
                        }
                        onDelete={() =>
                          setDeletingEq(item)
                        }
                      />
                    )
                  )
                )}
              </View>
            </View>
          )}
        </>
      )}

      {/* FORM LAB */}
      <LabFormModal
        visible={labFormVisible}
        mode={labFormMode}
        initial={
          labFormMode === "edit"
            ? selectedLab
            : null
        }
        allLabs={labs}
        onClose={() =>
          setLabFormVisible(false)
        }
        onSubmit={handleSubmitLab}
      />

      {/* FORM PERANGKAT */}
      <EquipmentFormModal
        visible={eqFormVisible}
        mode={eqFormMode}
        labName={selectedLab?.name ?? ""}
        initial={editingEq}
        existing={
          selectedLab?.perangkat ?? []
        }
        onClose={() => {
          setEqFormVisible(false);
          setEditingEq(null);
        }}
        onSubmit={handleSubmitEquipment}
      />

      {/* KONFIRMASI HAPUS LAB */}
      <ConfirmDialog
        visible={deletingLab !== null}
        title={
          mutating
            ? "Menghapus Laboratorium..."
            : "Hapus Laboratorium?"
        }
        message={
          mutating
            ? "Sedang memeriksa dan memproses penghapusan."
            : `Yakin ingin menghapus "${deletingLab?.name ?? ""}"? Lab yang masih memiliki jadwal atau peminjaman tidak dapat dihapus.`
        }
        onConfirm={handleDeleteLab}
        onCancel={() => {
          if (!mutating) {
            setDeletingLab(null);
          }
        }}
      />

      {/* KONFIRMASI HAPUS PERANGKAT */}
      <ConfirmDialog
        visible={deletingEq !== null}
        title={
          mutating
            ? "Menghapus Perangkat..."
            : "Hapus Perangkat?"
        }
        message={`Yakin ingin menghapus perangkat "${deletingEq?.nama ?? ""}"?`}
        onConfirm={handleDeleteEquipment}
        onCancel={() => {
          if (!mutating) {
            setDeletingEq(null);
          }
        }}
      />
    </LaboranScreenLayout>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.76,
  },

  section: {
    marginTop: 29,
  },

  sectionHeader: {
    marginBottom: 15,
  },

  sectionTitleRow: {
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
    fontSize: 18,
    fontWeight: "800",
    color: C.heading,
  },

  sectionDescription: {
    marginTop: 8,
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
  },

  // HERO
  hero: {
    padding: 21,
    borderRadius: 24,
    backgroundColor: C.navy,
    overflow: "hidden",
  },

  heroCircleOne: {
    position: "absolute",
    width: 170,
    height: 170,
    borderRadius: 85,
    top: -85,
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
      "rgba(255,255,255,0.17)",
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
    minHeight: 48,
    backgroundColor: C.white,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  heroButtonText: {
    color: C.navy,
    fontWeight: "800",
    fontSize: 12,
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
    minHeight: 133,
    padding: 14,
    borderRadius: 18,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
  },

  statIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 11,
  },

  statValue: {
    fontSize: 25,
    fontWeight: "900",
    color: C.heading,
  },

  statLabel: {
    color: C.body,
    fontSize: 11,
    fontWeight: "600",
    lineHeight: 16,
    marginTop: 5,
  },

  // LAB LIST
  sectionActionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  smallAddButton: {
    paddingHorizontal: 13,
    minHeight: 40,
    borderRadius: 11,
    backgroundColor: "#E8EFFF",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  smallAddButtonText: {
    color: C.blue,
    fontSize: 12,
    fontWeight: "800",
  },

  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.white,
    justifyContent: "center",
    alignItems: "center",
  },

  labScrollContent: {
    gap: 11,
    paddingVertical: 3,
  },

  labScrollItem: {
    width: 220,
  },

  labGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 11,
  },

  labGridItem: {
    width: "47%",
    flexGrow: 1,
  },

  labChoice: {
    minHeight: 178,
    backgroundColor: C.white,
    borderRadius: 19,
    borderWidth: 1.3,
    borderColor: C.border,
    padding: 14,
  },

  labChoiceSelected: {
    backgroundColor: "#F8FAFF",
    borderColor: C.blue,
  },

  labChoiceTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },

  labIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#E8EFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  labChoiceTitle: {
    color: C.heading,
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 19,
  },

  labChoiceRoomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 6,
  },

  labChoiceRoom: {
    color: C.muted,
    fontSize: 11,
    flex: 1,
  },

  labChoiceBottom: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    gap: 8,
  },

  labStatusBadge: {
    borderRadius: 9,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },

  labStatusText: {
    fontSize: 10,
    fontWeight: "800",
  },

  labEquipmentCount: {
    color: C.muted,
    fontSize: 10,
    fontWeight: "600",
    marginLeft: "auto",
  },

  // SELECTED LAB
  selectedLabHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    borderRadius: 18,
    backgroundColor: C.navy,
    padding: 17,
    marginBottom: 14,
  },

  selectedLabIcon: {
    width: 49,
    height: 49,
    borderRadius: 14,
    backgroundColor:
      "rgba(255,255,255,0.17)",
    alignItems: "center",
    justifyContent: "center",
  },

  selectedLabText: {
    flex: 1,
  },

  selectedLabName: {
    color: C.white,
    fontSize: 16,
    fontWeight: "800",
  },

  selectedLabRoom: {
    color: "#D4E3FF",
    fontSize: 11,
    marginTop: 5,
  },

  // CONTENT CARD
  contentCard: {
    padding: 16,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 19,
    marginBottom: 14,
  },

  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  cardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: C.heading,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
  },

  detailRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#EDF1F7",
  },

  detailRowIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "#E8EFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  detailRowText: {
    flex: 1,
    minWidth: 0,
  },

  detailLabel: {
    color: C.muted,
    fontSize: 11,
    marginBottom: 5,
  },

  detailValue: {
    color: C.heading,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 19,
  },

  actionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 13,
  },

  editButton: {
    flex: 1,
    minHeight: 45,
    borderRadius: 12,
    backgroundColor: "#E8EFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  editText: {
    color: C.blue,
    fontSize: 12,
    fontWeight: "800",
  },

  deleteButton: {
    flex: 1,
    minHeight: 45,
    borderRadius: 12,
    backgroundColor: "#FFE8E8",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  deleteText: {
    color: C.red,
    fontSize: 12,
    fontWeight: "800",
  },

  // EQUIPMENT
  deviceHeader: {
    marginBottom: 15,
  },

  deviceHeaderText: {
    flex: 1,
  },

  deviceSubtitle: {
    color: C.muted,
    fontSize: 11,
    marginTop: 7,
  },

  addEquipmentButton: {
    minHeight: 47,
    borderRadius: 13,
    backgroundColor: C.blue,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },

  addEquipmentText: {
    color: C.white,
    fontSize: 12,
    fontWeight: "800",
  },

  equipmentCard: {
    backgroundColor: "#F8FAFF",
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 15,
    padding: 13,
    marginBottom: 10,
  },

  equipmentTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  equipmentIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#E8EFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  equipmentInfo: {
    flex: 1,
    minWidth: 0,
  },

  equipmentName: {
    fontSize: 13,
    fontWeight: "800",
    color: C.heading,
  },

  equipmentId: {
    color: C.muted,
    fontSize: 10,
    marginTop: 5,
  },

  quantityBadge: {
    alignItems: "center",
    backgroundColor: "#E1F7EB",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },

  quantityNumber: {
    color: C.green,
    fontSize: 16,
    fontWeight: "900",
  },

  quantityLabel: {
    color: C.green,
    fontSize: 9,
    fontWeight: "700",
  },

  equipmentActions: {
    flexDirection: "row",
    gap: 9,
    marginTop: 13,
  },

  equipmentEditButton: {
    flex: 1,
    minHeight: 38,
    borderRadius: 10,
    backgroundColor: "#E8EFFF",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },

  equipmentEditText: {
    color: C.blue,
    fontSize: 11,
    fontWeight: "800",
  },

  equipmentDeleteButton: {
    flex: 1,
    minHeight: 38,
    borderRadius: 10,
    backgroundColor: "#FFE8E8",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },

  equipmentDeleteText: {
    color: C.red,
    fontSize: 11,
    fontWeight: "800",
  },

  // STATES
  stateCard: {
    marginTop: 22,
    padding: 25,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 20,
    alignItems: "center",
  },

  stateTitle: {
    color: C.heading,
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 12,
  },

  stateText: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 11,
  },

  retryButton: {
    marginTop: 17,
    minHeight: 43,
    borderRadius: 11,
    paddingHorizontal: 18,
    backgroundColor: C.blue,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  retryText: {
    color: C.white,
    fontSize: 12,
    fontWeight: "800",
  },

  emptyCard: {
    padding: 25,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 19,
    alignItems: "center",
  },

  emptyTitle: {
    color: C.heading,
    fontSize: 15,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 12,
  },

  emptyDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 9,
  },

  deviceEmpty: {
    backgroundColor: "#F8FAFF",
    borderRadius: 15,
    alignItems: "center",
    padding: 22,
  },

  deviceEmptyTitle: {
    color: C.heading,
    fontSize: 13,
    fontWeight: "800",
    marginTop: 12,
  },

  deviceEmptyText: {
    color: C.muted,
    fontSize: 11,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 7,
  },
});
