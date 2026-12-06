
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
  View,
  useWindowDimensions,
} from "react-native";

import {
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";

import { useFocusEffect } from "expo-router";

import LaboranScreenLayout from "@/components/Organisms/LaboranScreenLayout";

import ScheduleFormModal, {
  DAYS,
  type ScheduleInput,
} from "@/components/Organisms/ScheduleFormModal";

import type {
  Schedule,
} from "@/components/Molecules/LaboranScheduleCard";

import ChipSelector from "@/components/Molecules/ChipSelector";
import ConfirmDialog from "@/components/Molecules/ConfirmDialog";
import { useToast } from "@/components/Molecules/Toast";

import { supabase } from "@/lib/supabase";

// ==================== COLORS ====================

const C = {
  navy: "#173B91",
  blue: "#2859D8",
  cyan: "#0F9488",
  white: "#FFFFFF",
  background: "#F0F4FC",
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

// ==================== DATABASE TYPES ====================

type LabRow = {
  id_lab: number;
  nama_lab: string;
  ruangan: string | null;
  icon: string | null;
  status: string | null;
};

type ScheduleRow = {
  id_jadwal: number;
  id_lab: number;
  hari: string;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
  mata_pelajaran: string;
  nama_guru: string;
  kelas: string;
  status: string;
};

type LabItem = {
  id: string;
  name: string;
  room: string;
  icon: MaterialIconName;
  status: string;
};

const DAY_FILTERS = ["Semua", ...DAYS];
const labs: LabItem[] = [
  { id: 'LAB-001', name: 'Lab Pemrograman', room: 'Ruang Lab 1', icon: 'monitor', status: 'Tersedia' },
  { id: 'LAB-002', name: 'Lab Jaringan', room: 'Ruang Lab 2', icon: 'lan', status: 'Dipakai' },
  { id: 'LAB-003', name: 'Lab Fiber Optik', room: 'Ruang Lab 3', icon: 'access-point', status: 'Tersedia' },
];

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

// ==================== DATE HELPERS ====================

function parseDateInput(value: string): string | null {
  const raw = value.trim();

  let year: number;
  let month: number;
  let day: number;

  const iso =
    /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);

  if (iso) {
    year = Number(iso[1]);
    month = Number(iso[2]);
    day = Number(iso[3]);
  } else {
    const indonesia =
      /^(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})$/i.exec(
        raw
      );

    if (!indonesia) return null;

    day = Number(indonesia[1]);
    year = Number(indonesia[3]);

    month =
      MONTHS.findIndex(
        (item) =>
          item.toLowerCase() ===
          indonesia[2].toLowerCase()
      ) + 1;

    if (month === 0) return null;
  }

  const date = new Date(
    year,
    month - 1,
    day
  );

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return [
    String(year).padStart(4, "0"),
    String(month).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join("-");
}

function formatDisplayDate(value: string) {
  const dateKey = String(value ?? "").slice(0, 10);

  const [year, month, day] = dateKey
    .split("-")
    .map(Number);

  const date = new Date(
    year,
    month - 1,
    day
  );

  if (
    !year ||
    !month ||
    !day ||
    Number.isNaN(date.getTime())
  ) {
    return "-";
  }

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getDayFromISO(value: string) {
  const [year, month, day] = value
    .split("-")
    .map(Number);

  const date = new Date(year, month - 1, day);

  return [
    "Minggu",
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
  ][date.getDay()];
}

// ==================== TIME HELPERS ====================

function normalizeTime(value: string): string | null {
  const match =
    /^([01]?\d|2[0-3])[.:]([0-5]\d)$/.exec(
      value.trim()
    );

  if (!match) return null;

  return (
    `${String(Number(match[1])).padStart(2, "0")}:` +
    match[2]
  );
}

function displayTime(value: string) {
  return String(value ?? "")
    .slice(0, 5)
    .replace(":", ".");
}

function splitTimeRange(value: string) {
  const [start = "", end = ""] =
    value.split(/\s*-\s*/);

  return {
    start: normalizeTime(start),
    end: normalizeTime(end),
  };
}

function getDatabaseId(schedule: Schedule) {
  const id = Number(
    String(schedule.id).replace(/^JAD-/, "")
  );

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error(
      "ID jadwal tidak valid. Muat ulang halaman."
    );
  }

  return id;
}

// ==================== STATUS ====================

function scheduleStatus(status: string) {
  if (status === "Berlangsung") {
    return {
      bg: "#E1F7EB",
      fg: C.green,
      icon: "radio-button-on-outline" as IoniconName,
    };
  }

  return {
    bg: "#FFF3DF",
    fg: C.amber,
    icon: "time-outline" as IoniconName,
  };
}

// ==================== STAT CARD ====================

function SummaryCard({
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
    <View style={styles.summaryCard}>
      <View
        style={[
          styles.summaryIcon,
          { backgroundColor: tint },
        ]}
      >
        <Ionicons
          name={icon}
          size={21}
          color={foreground}
        />
      </View>

      <Text style={styles.summaryValue}>
        {value}
      </Text>

      <Text style={styles.summaryLabel}>
        {label}
      </Text>
    </View>
  );
}

// ==================== LAB CARD ====================

function LabChoiceCard({
  lab,
  count,
  selected,
  onPress,
}: {
  lab: LabItem;
  count: number;
  selected: boolean;
  onPress: () => void;
}) {
  const isAvailable =
    lab.status.trim().toLowerCase() ===
    "tersedia";

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Pilih ${lab.name}`}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.labCard,
        selected && styles.labCardSelected,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.labTop}>
        <View style={styles.labIcon}>
          <MaterialCommunityIcons
            name={lab.icon}
            size={24}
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
        style={styles.labName}
        numberOfLines={2}
      >
        {lab.name}
      </Text>

      <View style={styles.labRoomRow}>
        <Ionicons
          name="location-outline"
          size={14}
          color={C.muted}
        />

        <Text style={styles.labRoom}>
          {lab.room}
        </Text>
      </View>

      <View style={styles.labFooter}>
        <View
          style={[
            styles.statusDot,
            {
              backgroundColor: isAvailable
                ? C.green
                : C.amber,
            },
          ]}
        />

        <Text
          style={styles.labStatus}
          numberOfLines={1}
        >
          {lab.status}
        </Text>

        <Text style={styles.labCount}>
          {count} jadwal
        </Text>
      </View>
    </Pressable>
  );
}

// ==================== SCHEDULE CARD ====================

function ScheduleCard({
  schedule,
  onEdit,
  onDelete,
}: {
  schedule: Schedule;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const status = scheduleStatus(
    schedule.status
  );

  return (
    <View style={styles.scheduleCard}>
      <View style={styles.scheduleTop}>
        <View style={styles.scheduleIcon}>
          <Ionicons
            name="calendar-outline"
            size={23}
            color={C.blue}
          />
        </View>

        <View style={styles.scheduleNameArea}>
          <Text
            style={styles.scheduleSubject}
            numberOfLines={3}
          >
            {schedule.subject}
          </Text>

          <Text style={styles.scheduleId}>
            {schedule.id}
          </Text>
        </View>
      </View>

      <View style={styles.badgeRow}>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: status.bg },
          ]}
        >
          <Ionicons
            name={status.icon}
            size={14}
            color={status.fg}
          />

          <Text
            style={[
              styles.statusBadgeText,
              { color: status.fg },
            ]}
          >
            {schedule.status}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.infoRow}>
        <Ionicons
          name="calendar-clear-outline"
          size={16}
          color={C.muted}
        />

        <Text style={styles.infoText}>
          {schedule.day}, {schedule.date}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons
          name="time-outline"
          size={16}
          color={C.muted}
        />

        <Text style={styles.infoText}>
          {schedule.time}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons
          name="person-outline"
          size={16}
          color={C.muted}
        />

        <Text style={styles.infoText}>
          {schedule.teacher}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons
          name="people-outline"
          size={16}
          color={C.muted}
        />

        <Text style={styles.infoText}>
          {schedule.className}
        </Text>
      </View>

      <View style={styles.scheduleActions}>
        <Pressable
          onPress={onEdit}
          style={({ pressed }) => [
            styles.editButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name="create-outline"
            size={17}
            color={C.blue}
          />

          <Text style={styles.editButtonText}>
            Edit Jadwal
          </Text>
        </Pressable>

        <Pressable
          onPress={onDelete}
          style={({ pressed }) => [
            styles.deleteButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name="trash-outline"
            size={17}
            color={C.red}
          />

          <Text style={styles.deleteButtonText}>
            Hapus
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

// ==================== MAIN SCREEN ====================

export default function KelolaJadwalLabScreen() {
  const toast = useToast();

  const { width } = useWindowDimensions();
  const wide = width >= 768;

  const [labs, setLabs] =
    useState<LabItem[]>([]);

  const [schedules, setSchedules] =
    useState<Schedule[]>([]);

  const [selectedLabId, setSelectedLabId] =
    useState("");

  const [selectedDay, setSelectedDay] =
    useState("Semua");

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [formVisible, setFormVisible] =
    useState(false);

  const [formMode, setFormMode] =
    useState<"add" | "edit">("add");

  const [editing, setEditing] =
    useState<Schedule | null>(null);

  const [deleting, setDeleting] =
    useState<Schedule | null>(null);

  const [deletingBusy, setDeletingBusy] =
    useState(false);

  const loadSequence = useRef(0);
  const mutationLock = useRef(false);

  // ==================== DATA ====================

  const loadData = useCallback(
    async (silent = false) => {
      const sequence =
        ++loadSequence.current;

      if (!silent) setLoading(true);
      setErrorMessage("");

      try {
        // Pastikan pengguna adalah Laboran aktif.
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          throw new Error(
            "Sesi login tidak valid. Silakan login kembali."
          );
        }

        const {
          data: profile,
          error: profileError,
        } = await supabase
          .from("users")
          .select("role, is_active")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) {
          throw profileError;
        }

        if (
          !profile ||
          String(profile.role ?? "")
            .trim()
            .toLowerCase() !== "laboran" ||
          profile.is_active !== true
        ) {
          throw new Error(
            "Halaman ini hanya dapat diakses Laboran aktif."
          );
        }

        // Ambil data asli dari Supabase.
        const [
          labResult,
          scheduleResult,
        ] = await Promise.all([
          supabase
            .from("laboratorium")
            .select(
              "id_lab, nama_lab, ruangan, icon, status"
            )
            .order("nama_lab", {
              ascending: true,
            }),

          supabase
            .from("jadwal_lab")
            .select(
              `
              id_jadwal,
              id_lab,
              hari,
              tanggal,
              jam_mulai,
              jam_selesai,
              mata_pelajaran,
              nama_guru,
              kelas,
              status
              `
            )
            .order("tanggal", {
              ascending: true,
            })
            .order("jam_mulai", {
              ascending: true,
            }),
        ]);

        if (labResult.error) {
          throw new Error(
            "Gagal mengambil laboratorium: " +
              labResult.error.message
          );
        }

        if (scheduleResult.error) {
          throw new Error(
            "Gagal mengambil jadwal: " +
              scheduleResult.error.message
          );
        }

        const labRows =
          (labResult.data ?? []) as LabRow[];

        const scheduleRows =
          (scheduleResult.data ?? []) as ScheduleRow[];

        const mappedLabs: LabItem[] =
          labRows.map((item) => ({
            id: String(item.id_lab),
            name: item.nama_lab,
            room: item.ruangan || "-",
            icon: (
              item.icon || "monitor"
            ) as MaterialIconName,
            status:
              item.status || "Tidak diketahui",
          }));

        const mappedSchedules: Schedule[] =
          scheduleRows.map((item) => ({
            id: `JAD-${item.id_jadwal}`,
            labId: String(item.id_lab),

            day: item.hari,
            date: formatDisplayDate(
              item.tanggal
            ),

            time:
              `${displayTime(item.jam_mulai)} - ` +
              `${displayTime(item.jam_selesai)}`,

            subject: item.mata_pelajaran,
            teacher: item.nama_guru,
            className: item.kelas,

            status:
              item.status === "Berlangsung"
                ? "Berlangsung"
                : "Terjadwal",
          }));

        if (
          sequence !== loadSequence.current
        ) {
          return;
        }

        setLabs(mappedLabs);
        setSchedules(mappedSchedules);

        setSelectedLabId((previous) => {
          const stillExists =
            mappedLabs.some(
              (item) => item.id === previous
            );

          return stillExists
            ? previous
            : mappedLabs[0]?.id ?? "";
        });

        setErrorMessage("");
      } catch (error: unknown) {
        if (
          sequence !== loadSequence.current
        ) {
          return;
        }

        console.error(
          "Gagal memuat Jadwal Lab:",
          error
        );

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal mengambil data jadwal."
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
      loadData();

      const channel = supabase
        .channel("laboran-jadwal-live")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "jadwal_lab",
          },
          () => loadData(true)
        )
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "laboratorium",
          },
          () => loadData(true)
        )
        .subscribe();

      return () => {
        loadSequence.current += 1;
        supabase.removeChannel(channel);
      };
    }, [loadData])
  );

  const refresh = () => {
    if (refreshing) return;

    setRefreshing(true);
    loadData(true);
  };

  // ==================== DERIVED DATA ====================

  const selectedLab =
    labs.find(
      (item) => item.id === selectedLabId
    ) ?? null;

  const labSchedules = useMemo(
    () =>
      schedules.filter(
        (item) => item.labId === selectedLabId
      ),
    [schedules, selectedLabId]
  );

  const visibleSchedules = useMemo(
    () =>
      selectedDay === "Semua"
        ? labSchedules
        : labSchedules.filter(
            (item) =>
              item.day === selectedDay
          ),
    [labSchedules, selectedDay]
  );

  const plannedCount = schedules.filter(
    (item) => item.status === "Terjadwal"
  ).length;

  const ongoingCount = schedules.filter(
    (item) => item.status === "Berlangsung"
  ).length;

  // ==================== ACTIONS ====================

  const selectLab = (id: string) => {
    setSelectedLabId(id);
    setSelectedDay("Semua");
  };

  const openAdd = () => {
    if (!selectedLab) return;

    setEditing(null);
    setFormMode("add");
    setFormVisible(true);
  };

  const openEdit = (schedule: Schedule) => {
    setEditing(schedule);
    setFormMode("edit");
    setFormVisible(true);
  };

  // ==================== CHECK OVERLAP ====================

  const checkOverlap = async (
    labId: number,
    dateISO: string,
    startTime: string,
    endTime: string,
    exceptId?: number
  ) => {
    const { data, error } = await supabase
      .from("jadwal_lab")
      .select(
        "id_jadwal, jam_mulai, jam_selesai"
      )
      .eq("id_lab", labId)
      .eq("tanggal", dateISO);

    if (error) {
      throw new Error(
        "Gagal memeriksa bentrok jadwal: " +
          error.message
      );
    }

    const clash = (data ?? []).find(
      (item) => {
        if (
          exceptId !== undefined &&
          Number(item.id_jadwal) === exceptId
        ) {
          return false;
        }

        const otherStart =
          String(item.jam_mulai).slice(0, 5);

        const otherEnd =
          String(item.jam_selesai).slice(0, 5);

        return (
          startTime < otherEnd &&
          endTime > otherStart
        );
      }
    );

    if (clash) {
      throw new Error(
        "Jadwal bentrok dengan pemakaian lain " +
          `pada pukul ${String(clash.jam_mulai).slice(0, 5)}–` +
          `${String(clash.jam_selesai).slice(0, 5)}.`
      );
    }
  };

  // ==================== SAVE TO SUPABASE ====================

  const handleSubmit = async (
    input: ScheduleInput
  ) => {
    if (mutationLock.current) return;

    if (!selectedLab) {
      throw new Error(
        "Pilih laboratorium terlebih dahulu."
      );
    }

    const labId = Number(selectedLab.id);
    const dateISO = parseDateInput(input.date);

    const { start, end } =
      splitTimeRange(input.time);

    if (!dateISO) {
      throw new Error(
        "Tanggal tidak valid."
      );
    }

    if (
      !start ||
      !end ||
      end <= start
    ) {
      throw new Error(
        "Rentang waktu tidak valid."
      );
    }

    if (
      getDayFromISO(dateISO) !== input.day
    ) {
      throw new Error(
        "Hari tidak sesuai dengan tanggal."
      );
    }

    if (!Number.isSafeInteger(labId)) {
      throw new Error(
        "ID laboratorium tidak valid."
      );
    }

    mutationLock.current = true;

    try {
      const editingId =
        formMode === "edit" && editing
          ? getDatabaseId(editing)
          : undefined;

      // Periksa jadwal terbaru di database.
      await checkOverlap(
        labId,
        dateISO,
        start,
        end,
        editingId
      );

      const payload = {
        id_lab: labId,
        hari: input.day,
        tanggal: dateISO,
        jam_mulai: start,
        jam_selesai: end,
        mata_pelajaran: input.subject.trim(),
        nama_guru: input.teacher.trim(),
        kelas: input.className.trim(),
      };

      if (formMode === "add") {
        const { data, error } = await supabase
          .from("jadwal_lab")
          .insert({
            ...payload,
            status: "Terjadwal",
          })
          .select("id_jadwal")
          .single();

        if (error) throw error;

        if (!data) {
          throw new Error(
            "Jadwal tidak berhasil ditambahkan."
          );
        }

        toast.show(
          "Jadwal berhasil ditambahkan"
        );
      } else {
        if (editingId === undefined) {
          throw new Error(
            "Jadwal yang akan diedit tidak ditemukan."
          );
        }

        const { data, error } = await supabase
          .from("jadwal_lab")
          .update(payload)
          .eq("id_jadwal", editingId)
          .select("id_jadwal")
          .maybeSingle();

        if (error) throw error;

        if (!data) {
          throw new Error(
            "Jadwal tidak ditemukan atau tidak memiliki izin edit."
          );
        }

        toast.show(
          "Jadwal berhasil diperbarui"
        );
      }

      setFormVisible(false);
      setEditing(null);

      await loadData(true);
    } catch (error) {
      console.error(
        "Gagal menyimpan jadwal:",
        error
      );

      // Diterima oleh ScheduleFormModal
      // untuk menampilkan pesan kesalahan.
      throw error;
    } finally {
      mutationLock.current = false;
    }
  };

  // ==================== DELETE FROM SUPABASE ====================

  const handleDelete = async () => {
    if (!deleting || mutationLock.current) {
      return;
    }

    mutationLock.current = true;
    setDeletingBusy(true);

    try {
      const id = getDatabaseId(deleting);

      const { data, error } = await supabase
        .from("jadwal_lab")
        .delete()
        .eq("id_jadwal", id)
        .select("id_jadwal")
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        throw new Error(
          "Jadwal tidak ditemukan atau tidak memiliki izin hapus."
        );
      }

      setDeleting(null);

      toast.show(
        "Jadwal berhasil dihapus"
      );

      await loadData(true);
    } catch (error: unknown) {
      console.error(
        "Gagal menghapus jadwal:",
        error
      );

      toast.show(
        error instanceof Error
          ? error.message
          : "Jadwal gagal dihapus."
      );
    } finally {
      mutationLock.current = false;
      setDeletingBusy(false);
    }
  };

  // ==================== RENDER ====================

  return (
    <LaboranScreenLayout
      title="Kelola Jadwal Lab"
      description="Tambah, ubah, dan hapus jadwal praktikum"
      icon="calendar-edit"
      activeRoute="JadwalLab"
      toastMessage={toast.message}
    >
      {/* HERO */}
      <View style={styles.hero}>
        <View style={styles.heroCircleOne} />
        <View style={styles.heroCircleTwo} />

        <View style={styles.heroTop}>
          <View style={styles.heroIcon}>
            <MaterialCommunityIcons
              name="calendar-clock"
              size={27}
              color={C.white}
            />
          </View>

          <MaterialCommunityIcons
            name="monitor-dashboard"
            size={25}
            color="#BFD7FF"
          />
        </View>

        <Text style={styles.heroTitle}>
          Atur jadwal
          {"\n"}
          lebih praktis.
        </Text>

        <Text style={styles.heroDescription}>
          Jadwal laboratorium yang kamu kelola
          akan tersimpan dan dapat diakses
          melalui sistem SILAKOM.
        </Text>

        <View style={styles.heroInfo}>
          <Ionicons
            name="calendar-outline"
            size={18}
            color={C.navy}
          />

          <Text style={styles.heroInfoText}>
            {schedules.length} jadwal tercatat
          </Text>
        </View>
      </View>

      {/* LOADING / ERROR */}
      {loading ? (
        <View style={styles.stateCard}>
          <ActivityIndicator
            size="large"
            color={C.blue}
          />

          <Text style={styles.stateText}>
            Memuat data laboratorium dan jadwal...
          </Text>
        </View>
      ) : errorMessage ? (
        <View style={styles.stateCard}>
          <Ionicons
            name="alert-circle-outline"
            size={35}
            color={C.red}
          />

          <Text style={styles.stateTitle}>
            Jadwal Gagal Dimuat
          </Text>

          <Text style={styles.stateText}>
            {errorMessage}
          </Text>

          <Pressable
            onPress={() => loadData()}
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
          {/* SUMMARY */}
          <View style={styles.section}>
            <View style={styles.sectionHeading}>
              <View style={styles.sectionAccent} />

              <Text style={styles.sectionTitle}>
                Ringkasan Jadwal
              </Text>
            </View>

            <Text style={styles.sectionDescription}>
              Data aktual dari seluruh laboratorium.
            </Text>

            <View style={styles.summaryGrid}>
              <SummaryCard
                value={labs.length}
                label="Laboratorium"
                icon="business-outline"
                tint="#E8EFFF"
                foreground={C.blue}
              />

              <SummaryCard
                value={schedules.length}
                label="Total Jadwal"
                icon="calendar-outline"
                tint="#EDE9FE"
                foreground="#7C3AED"
              />

              <SummaryCard
                value={plannedCount}
                label="Terjadwal"
                icon="time-outline"
                tint="#FFF3DF"
                foreground={C.amber}
              />

              <SummaryCard
                value={ongoingCount}
                label="Berlangsung"
                icon="radio-button-on-outline"
                tint="#E1F7EB"
                foreground={C.green}
              />
            </View>
          </View>

          {/* LABORATORIUM */}
          <View style={styles.section}>
            <View style={styles.sectionHeading}>
              <View
                style={[
                  styles.sectionAccent,
                  { backgroundColor: C.cyan },
                ]}
              />

              <Text style={styles.sectionTitle}>
                Pilih Laboratorium
              </Text>
            </View>

            <Text style={styles.sectionDescription}>
              Pilih lab untuk mengelola jadwalnya.
            </Text>

            {labs.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons
                  name="business-outline"
                  size={35}
                  color={C.blue}
                />

                <Text style={styles.emptyTitle}>
                  Belum ada laboratorium
                </Text>

                <Text style={styles.emptyDescription}>
                  Tambahkan laboratorium terlebih
                  dahulu melalui menu Detail Lab.
                </Text>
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
                    style={styles.labItem}
                  >
                    <LabChoiceCard
                      lab={lab}
                      count={
                        schedules.filter(
                          (item) =>
                            item.labId === lab.id
                        ).length
                      }
                      selected={
                        lab.id === selectedLabId
                      }
                      onPress={() =>
                        selectLab(lab.id)
                      }
                    />
                  </View>
                ))}
              </ScrollView>
            )}
          </View>

          {/* DAFTAR JADWAL */}
          {selectedLab && (
            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <View style={styles.sectionAccent} />

                <Text style={styles.sectionTitle}>
                  Jadwal Penggunaan
                </Text>
              </View>

              <View style={styles.selectedLabBox}>
                <View style={styles.selectedLabIcon}>
                  <MaterialCommunityIcons
                    name={selectedLab.icon}
                    size={22}
                    color={C.blue}
                  />
                </View>

                <View style={styles.selectedLabText}>
                  <Text style={styles.selectedLabName}>
                    {selectedLab.name}
                  </Text>

                  <Text style={styles.selectedLabRoom}>
                    {selectedLab.room}
                  </Text>
                </View>

                <Text style={styles.selectedLabCount}>
                  {labSchedules.length} jadwal
                </Text>
              </View>

              <Pressable
                onPress={openAdd}
                style={({ pressed }) => [
                  styles.addButton,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name="add-circle-outline"
                  size={21}
                  color={C.white}
                />

                <Text style={styles.addButtonText}>
                  Tambah Jadwal
                </Text>

                <Ionicons
                  name="arrow-forward"
                  size={18}
                  color={C.white}
                />
              </Pressable>

              <Text style={styles.filterTitle}>
                Filter Hari
              </Text>

              <ChipSelector
                options={DAY_FILTERS}
                value={selectedDay}
                onChange={setSelectedDay}
              />

              <View style={styles.resultRow}>
                <Text style={styles.resultText}>
                  {visibleSchedules.length} jadwal ditemukan
                </Text>

                <Pressable
                  onPress={refresh}
                  disabled={refreshing}
                  accessibilityRole="button"
                  accessibilityLabel="Muat ulang jadwal"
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

              {visibleSchedules.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Ionicons
                    name="calendar-clear-outline"
                    size={34}
                    color={C.blue}
                  />

                  <Text style={styles.emptyTitle}>
                    Belum ada jadwal
                  </Text>

                  <Text style={styles.emptyDescription}>
                    {selectedDay === "Semua"
                      ? "Belum ada jadwal pada laboratorium ini."
                      : `Belum ada jadwal hari ${selectedDay}.`}
                  </Text>
                </View>
              ) : (
                <View style={styles.scheduleGrid}>
                  {visibleSchedules.map(
                    (schedule) => (
                      <View
                        key={schedule.id}
                        style={[
                          styles.scheduleGridItem,
                          wide &&
                            styles.scheduleGridItemWide,
                        ]}
                      >
                        <ScheduleCard
                          schedule={schedule}
                          onEdit={() =>
                            openEdit(schedule)
                          }
                          onDelete={() =>
                            setDeleting(schedule)
                          }
                        />
                      </View>
                    )
                  )}
                </View>
              )}
            </View>
          )}
        </>
      )}

      {/* FORM MODAL */}
      <ScheduleFormModal
        visible={formVisible}
        mode={formMode}
        labName={selectedLab?.name ?? ""}
        initial={editing}
        existing={labSchedules}
        onClose={() => {
          setFormVisible(false);
          setEditing(null);
        }}
        onSubmit={handleSubmit}
      />

      {/* DELETE CONFIRMATION */}
      <ConfirmDialog
        visible={deleting !== null}
        title={
          deletingBusy
            ? "Menghapus Jadwal..."
            : "Hapus Jadwal?"
        }
        message={
          deletingBusy
            ? "Sedang menghapus data dari Supabase."
            : `Yakin ingin menghapus "${deleting?.subject ?? ""}"? Tindakan ini tidak dapat dibatalkan.`
        }
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deletingBusy) {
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

  section: {
    marginTop: 28,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 7,
  },

  sectionAccent: {
    width: 4,
    height: 22,
    borderRadius: 4,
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
    marginBottom: 15,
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
    right: -70,
    top: -80,
    backgroundColor: "rgba(93,160,255,0.22)",
  },

  heroCircleTwo: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    bottom: -70,
    left: -50,
    backgroundColor: "rgba(55,201,208,0.15)",
  },

  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 19,
  },

  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.17)",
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

  heroInfo: {
    minHeight: 45,
    borderRadius: 13,
    backgroundColor: C.white,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
  },

  heroInfoText: {
    color: C.navy,
    fontSize: 12,
    fontWeight: "800",
  },

  // SUMMARY
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 11,
  },

  summaryCard: {
    width: "47%",
    flexGrow: 1,
    minHeight: 132,
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
  },

  summaryIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  summaryValue: {
    fontSize: 25,
    fontWeight: "900",
    color: C.heading,
  },

  summaryLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: C.body,
    marginTop: 5,
  },

  // LAB CARDS
  labScrollContent: {
    gap: 11,
    paddingVertical: 3,
  },

  labItem: {
    width: 220,
  },

  labCard: {
    minHeight: 175,
    backgroundColor: C.white,
    borderWidth: 1.3,
    borderColor: C.border,
    borderRadius: 18,
    padding: 14,
  },

  labCardSelected: {
    borderColor: C.blue,
    backgroundColor: "#F8FAFF",
  },

  labTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },

  labIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#E8EFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  labName: {
    color: C.heading,
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 19,
  },

  labRoomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 6,
  },

  labRoom: {
    color: C.muted,
    fontSize: 11,
  },

  labFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 13,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  labStatus: {
    color: C.body,
    fontSize: 10,
    flexShrink: 1,
  },

  labCount: {
    marginLeft: "auto",
    color: C.blue,
    fontSize: 10,
    fontWeight: "800",
  },

  // SELECTED LAB
  selectedLabBox: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginTop: 12,
    marginBottom: 14,
  },

  selectedLabIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#E8EFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  selectedLabText: {
    flex: 1,
  },

  selectedLabName: {
    color: C.heading,
    fontWeight: "800",
    fontSize: 13,
  },

  selectedLabRoom: {
    color: C.muted,
    fontSize: 11,
    marginTop: 4,
  },

  selectedLabCount: {
    color: C.blue,
    fontSize: 10,
    fontWeight: "800",
  },

  // ADD / FILTER
  addButton: {
    minHeight: 51,
    backgroundColor: C.blue,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    marginBottom: 24,
  },

  addButtonText: {
    color: C.white,
    fontSize: 13,
    fontWeight: "800",
  },

  filterTitle: {
    color: C.heading,
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 11,
  },

  resultRow: {
    minHeight: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    marginTop: 13,
    marginBottom: 15,
  },

  resultText: {
    color: C.body,
    fontSize: 12,
    fontWeight: "700",
  },

  // SCHEDULE CARDS
  scheduleGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  scheduleGridItem: {
    width: "100%",
  },

  scheduleGridItemWide: {
    width: "48%",
    flexGrow: 1,
  },

  scheduleCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 19,
    padding: 15,
  },

  scheduleTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  scheduleIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#E8EFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  scheduleNameArea: {
    flex: 1,
  },

  scheduleSubject: {
    color: C.heading,
    fontSize: 14,
    fontWeight: "800",
  },

  scheduleId: {
    color: C.muted,
    fontSize: 10,
    marginTop: 4,
  },

  badgeRow: {
    flexDirection: "row",
    marginTop: 13,
  },

  statusBadge: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  statusBadgeText: {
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
    alignItems: "center",
    gap: 10,
    marginBottom: 11,
  },

  infoText: {
    flex: 1,
    color: C.body,
    fontSize: 12,
  },

  scheduleActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },

  editButton: {
    flex: 1.4,
    minHeight: 43,
    borderRadius: 12,
    backgroundColor: "#E8EFFF",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
  },

  editButtonText: {
    color: C.blue,
    fontSize: 12,
    fontWeight: "800",
  },

  deleteButton: {
    flex: 1,
    minHeight: 43,
    borderRadius: 12,
    backgroundColor: "#FFE8E8",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
  },

  deleteButtonText: {
    color: C.red,
    fontSize: 12,
    fontWeight: "800",
  },

  // STATES
  stateCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 25,
    alignItems: "center",
    marginTop: 22,
  },

  stateTitle: {
    color: C.heading,
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 11,
  },

  stateText: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 11,
  },

  retryButton: {
    minHeight: 44,
    backgroundColor: C.blue,
    borderRadius: 12,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 18,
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
    borderRadius: 19,
    padding: 25,
    alignItems: "center",
  },

  emptyTitle: {
    color: C.heading,
    fontSize: 15,
    fontWeight: "800",
    marginTop: 12,
    textAlign: "center",
  },

  emptyDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 8,
  },
});
