
import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import {
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";

import type { Schedule } from "../Molecules/LaboranScheduleCard";

import FormModal from "../Molecules/FormModal";
import FormField from "../Molecules/FormField";
import ChipSelector from "../Molecules/ChipSelector";

const C = {
  navy: "#173B91",
  blue: "#2859D8",
  cyan: "#0F9488",
  white: "#FFFFFF",
  heading: "#132445",
  body: "#43536A",
  muted: "#74829A",
  border: "#E2E9F5",
  red: "#CE4653",
};

export const DAYS = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
] as const;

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

export type ScheduleInput = {
  day: string;
  date: string;
  time: string;
  subject: string;
  teacher: string;
  className: string;
};

type Props = {
  visible: boolean;
  mode: "add" | "edit";
  labName: string;
  initial: Schedule | null;
  existing: Schedule[];
  onClose: () => void;
  onSubmit: (
    input: ScheduleInput
  ) => void | Promise<void>;
};

type ErrorKey =
  | "subject"
  | "className"
  | "teacher"
  | "day"
  | "date"
  | "start"
  | "end";

type Errors = Partial<
  Record<ErrorKey, string>
>;

// Menerima 07.30 maupun 07:30.
const TIME_RE =
  /^([01]?\d|2[0-3])[.:]([0-5]\d)$/;

function toMinutes(value: string): number | null {
  const match = TIME_RE.exec(value.trim());

  if (!match) return null;

  return (
    Number(match[1]) * 60 +
    Number(match[2])
  );
}

function formatTime(minutes: number) {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;

  return (
    `${String(hour).padStart(2, "0")}.` +
    `${String(minute).padStart(2, "0")}`
  );
}

function splitTime(value: string) {
  const [start = "", end = ""] =
    value.split(/\s*-\s*/);

  return { start, end };
}

// Mendukung:
// 19 Oktober 2026
// 2026-10-19
function parseDate(value: string): Date | null {
  const raw = value.trim();

  let year: number;
  let month: number;
  let day: number;

  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(
    raw
  );

  if (iso) {
    year = Number(iso[1]);
    month = Number(iso[2]);
    day = Number(iso[3]);
  } else {
    const indonesian =
      /^(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})$/i.exec(
        raw
      );

    if (!indonesian) return null;

    day = Number(indonesian[1]);
    year = Number(indonesian[3]);

    month =
      MONTHS.findIndex(
        (item) =>
          item.toLowerCase() ===
          indonesian[2].toLowerCase()
      ) + 1;

    if (month === 0) return null;
  }

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function dateKey(value: string): string | null {
  const date = parseDate(value);

  if (!date) return null;

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function getDayName(date: Date) {
  const names = [
    "Minggu",
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
  ];

  return names[date.getDay()];
}

// ==================== SECTION TITLE ====================

function SectionTitle({
  number,
  title,
  subtitle,
  icon,
  tint,
  foreground,
}: {
  number: string;
  title: string;
  subtitle: string;
  icon: React.ComponentProps<
    typeof MaterialCommunityIcons
  >["name"];
  tint: string;
  foreground: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View
        style={[
          styles.sectionIcon,
          { backgroundColor: tint },
        ]}
      >
        <MaterialCommunityIcons
          name={icon}
          size={22}
          color={foreground}
        />
      </View>

      <View style={styles.sectionText}>
        <Text style={styles.sectionNumber}>
          LANGKAH {number}
        </Text>

        <Text style={styles.sectionTitle}>
          {title}
        </Text>

        <Text style={styles.sectionSubtitle}>
          {subtitle}
        </Text>
      </View>
    </View>
  );
}

// ==================== MAIN FORM ====================

export default function ScheduleFormModal({
  visible,
  mode,
  labName,
  initial,
  existing,
  onClose,
  onSubmit,
}: Props) {
  const { width } = useWindowDimensions();

  const compact = width < 370;

  const [subject, setSubject] = useState("");
  const [className, setClassName] = useState("");
  const [teacher, setTeacher] = useState("");

  const [day, setDay] = useState("");
  const [date, setDate] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  const [errors, setErrors] =
    useState<Errors>({});

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] =
    useState("");

  const submitLock = useRef(false);

  // Isi ulang form saat modal dibuka.
  useEffect(() => {
    if (!visible) return;

    const parsedTime = splitTime(
      initial?.time ?? ""
    );

    setSubject(initial?.subject ?? "");
    setClassName(initial?.className ?? "");
    setTeacher(initial?.teacher ?? "");
    setDay(initial?.day ?? "");
    setDate(initial?.date ?? "");

    setStart(parsedTime.start);
    setEnd(parsedTime.end);

    setErrors({});
    setSaveError("");
    setSaving(false);
    submitLock.current = false;
  }, [visible, initial]);

  const clearError = (key: ErrorKey) => {
    setErrors((previous) => ({
      ...previous,
      [key]: undefined,
    }));

    setSaveError("");
  };

  // ==================== VALIDATION ====================

  const validate = (): ScheduleInput | null => {
    const next: Errors = {};

    if (!subject.trim()) {
      next.subject =
        "Mata pelajaran wajib diisi.";
    }

    if (!className.trim()) {
      next.className =
        "Kelas wajib diisi.";
    }

    if (!teacher.trim()) {
      next.teacher =
        "Nama guru wajib diisi.";
    }

    if (!day) {
      next.day =
        "Pilih hari terlebih dahulu.";
    }

    if (!date.trim()) {
      next.date =
        "Tanggal wajib diisi.";
    }

    const parsedDate = parseDate(date);

    if (date.trim() && !parsedDate) {
      next.date =
        "Tanggal tidak valid. Contoh: 19 Oktober 2026.";
    }

    if (parsedDate) {
      const actualDay = getDayName(parsedDate);

      if (
        day &&
        day !== actualDay
      ) {
        next.date =
          `Tanggal tersebut jatuh pada hari ${actualDay}, ` +
          `bukan ${day}.`;
      }

      if (
        actualDay === "Sabtu" ||
        actualDay === "Minggu"
      ) {
        next.date =
          "Jadwal hanya tersedia pada hari Senin sampai Jumat.";
      }
    }

    const startMin = toMinutes(start);
    const endMin = toMinutes(end);

    if (startMin === null) {
      next.start =
        "Format jam salah. Contoh: 07.30.";
    }

    if (endMin === null) {
      next.end =
        "Format jam salah. Contoh: 10.00.";
    }

    if (
      startMin !== null &&
      endMin !== null
    ) {
      if (endMin <= startMin) {
        next.end =
          "Jam selesai harus setelah jam mulai.";
      } else {
        const selectedDateKey =
          dateKey(date);

        // Pemeriksaan bentrok untuk jadwal
        // pada laboratorium yang sama.
        const clash = existing.find((item) => {
          if (item.id === initial?.id) {
            return false;
          }

          if (
            !selectedDateKey ||
            dateKey(item.date) !==
              selectedDateKey
          ) {
            return false;
          }

          const other = splitTime(item.time);

          const otherStart =
            toMinutes(other.start);

          const otherEnd =
            toMinutes(other.end);

          if (
            otherStart === null ||
            otherEnd === null
          ) {
            return false;
          }

          return (
            startMin < otherEnd &&
            endMin > otherStart
          );
        });

        if (clash) {
          next.start =
            `Bentrok dengan "${clash.subject}" ` +
            `(${clash.time}).`;
        }
      }
    }

    setErrors(next);

const firstError = Object.values(next).find(
  (message) => Boolean(message)
);

if (firstError) {
  setSaveError(firstError);
}

if (
  Object.keys(next).length > 0 ||
  startMin === null ||
  endMin === null
) {
  console.warn(
    "Validasi jadwal gagal:",
    next
  );

  return null;
}

    return {
      subject: subject.trim(),
      className: className.trim(),
      teacher: teacher.trim(),
      day,
      date: date.trim(),
      time:
        `${formatTime(startMin)} - ` +
        `${formatTime(endMin)}`,
    };
  };

  
  // ==================== SUBMIT ====================

  const handleSubmit = async () => {
    console.log(
      "[SILAKOM] Tombol Tambah Jadwal ditekan"
    );

    if (submitLock.current) return;

    const input = validate();

    if (!input) {
      console.warn(
        "[SILAKOM] Validasi formulir gagal"
      );
      return;
    }

    submitLock.current = true;
    setSaving(true);
    setSaveError("");

    try {
      await onSubmit(input);
    } catch (error: unknown) {
      console.error(
        "Gagal menyimpan jadwal:",
        error
      );

      setSaveError(
        error instanceof Error
          ? error.message
          : "Jadwal gagal disimpan. Silakan coba kembali."
      );
    } finally {
      submitLock.current = false;
      setSaving(false);
    }
  };


  // ==================== RENDER ====================

  return (
    
<FormModal
  visible={visible}
  title={
    mode === "add"
      ? "Tambah Jadwal"
      : "Edit Jadwal"
  }
  subtitle={labName}
  submitLabel={
    mode === "add"
      ? "Tambah Jadwal"
      : "Simpan Perubahan"
  }
  onClose={onClose}
  onSubmit={handleSubmit}
  errorMessage={
    Object.values(errors).find(Boolean) ||
    saveError ||
    undefined
  }
>

      {/* LAB TERPILIH */}
      <View style={styles.labInfo}>
        <View style={styles.labIcon}>
          <MaterialCommunityIcons
            name="monitor-dashboard"
            size={22}
            color={C.blue}
          />
        </View>

        <View style={styles.labInfoContent}>
          <Text style={styles.labInfoLabel}>
            LABORATORIUM DIPILIH
          </Text>

          <Text
            style={styles.labInfoName}
            numberOfLines={2}
          >
            {labName}
          </Text>
        </View>

        <Ionicons
          name="checkmark-circle"
          size={21}
          color={C.cyan}
        />
      </View>

      {/* BAGIAN 01 */}
      <SectionTitle
        number="01"
        title="Informasi Pembelajaran"
        subtitle="Lengkapi kegiatan praktikum."
        icon="school-outline"
        tint="#E8EFFF"
        foreground={C.blue}
      />

      <View style={styles.sectionDivider} />

      <FormField
        label="Mata Pelajaran"
        icon="book-outline"
        placeholder="Contoh: Praktikum Pemrograman"
        value={subject}
        onChangeText={(value) => {
          setSubject(value);
          clearError("subject");
        }}
        error={errors.subject}
      />

      <FormField
        label="Kelas"
        icon="people-outline"
        placeholder="Contoh: X RPL 1"
        value={className}
        onChangeText={(value) => {
          setClassName(value);
          clearError("className");
        }}
        autoCapitalize="characters"
        error={errors.className}
      />

      <FormField
        label="Guru Pengampu"
        icon="person-outline"
        placeholder="Nama guru"
        value={teacher}
        onChangeText={(value) => {
          setTeacher(value);
          clearError("teacher");
        }}
        autoCapitalize="words"
        error={errors.teacher}
      />

      {/* BAGIAN 02 */}
      <View style={styles.sectionSpacing}>
        <SectionTitle
          number="02"
          title="Hari & Tanggal"
          subtitle="Tentukan hari pelaksanaan."
          icon="calendar-month-outline"
          tint="#E1F7F3"
          foreground={C.cyan}
        />

        <View style={styles.sectionDivider} />

        <Text style={styles.label}>
          Hari <Text style={styles.required}>*</Text>
        </Text>

        <ChipSelector
          wrap
          options={DAYS}
          value={day}
          onChange={(value) => {
            setDay(value);
            clearError("day");
            clearError("date");
          }}
        />

        {!!errors.day && (
          <Text style={styles.error}>
            {errors.day}
          </Text>
        )}

        <View style={styles.dateField}>
          <FormField
            label="Tanggal"
            icon="calendar-outline"
            placeholder="Contoh: 19 Oktober 2026"
            value={date}
            onChangeText={(value) => {
              setDate(value);
              clearError("date");
            }}
            error={errors.date}
          />
        </View>

        <View style={styles.hintRow}>
          <Ionicons
            name="information-circle-outline"
            size={15}
            color={C.blue}
          />

          <Text style={styles.hintText}>
            Pilih hari sesuai tanggal kegiatan.
            Format tanggal juga bisa YYYY-MM-DD.
          </Text>
        </View>
      </View>

      {/* BAGIAN 03 */}
      <View style={styles.sectionSpacing}>
        <SectionTitle
          number="03"
          title="Waktu Penggunaan"
          subtitle="Tentukan jam mulai dan selesai."
          icon="clock-outline"
          tint="#FFF0E1"
          foreground="#DB8423"
        />

        <View style={styles.sectionDivider} />

        <View
          style={[
            styles.timeRow,
            compact && styles.timeColumn,
          ]}
        >
          <View style={styles.timeField}>
            <FormField
              label="Jam Mulai"
              icon="time-outline"
              placeholder="07.30"
              value={start}
              onChangeText={(value) => {
                setStart(value);
                clearError("start");
              }}
              error={errors.start}
              keyboardType="numbers-and-punctuation"
            />
          </View>

          {!compact && (
            <View style={styles.timeArrow}>
              <Ionicons
                name="arrow-forward"
                size={18}
                color={C.blue}
              />
            </View>
          )}

          <View style={styles.timeField}>
            <FormField
              label="Jam Selesai"
              icon="time-outline"
              placeholder="10.00"
              value={end}
              onChangeText={(value) => {
                setEnd(value);
                clearError("end");
              }}
              error={errors.end}
              keyboardType="numbers-and-punctuation"
            />
          </View>
        </View>

        <Text style={styles.timeHint}>
          Gunakan format 24 jam, misalnya
          07.30 sampai 10.00.
        </Text>
      </View>

      {/* PENGINGAT */}
      <View style={styles.notice}>
        <Ionicons
          name="shield-checkmark-outline"
          size={21}
          color={C.blue}
        />

        <Text style={styles.noticeText}>
          Pastikan informasi sudah benar.
          Sistem akan memeriksa kemungkinan
          bentrok jadwal pada laboratorium ini.
        </Text>
      </View>

      {!!saveError && (
        <View style={styles.saveError}>
          <Ionicons
            name="alert-circle-outline"
            size={20}
            color={C.red}
          />

          <Text style={styles.saveErrorText}>
            {saveError}
          </Text>
        </View>
      )}

      {saving && (
        <Text style={styles.savingText}>
          Menyimpan perubahan jadwal...
        </Text>
      )}
    </FormModal>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  labInfo: {
    backgroundColor: "#F2F6FF",
    borderWidth: 1,
    borderColor: "#DCE8FF",
    borderRadius: 15,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginBottom: 24,
  },

  labIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#E0EAFE",
    alignItems: "center",
    justifyContent: "center",
  },

  labInfoContent: {
    flex: 1,
    minWidth: 0,
  },

  labInfoLabel: {
    color: C.blue,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
    marginBottom: 4,
  },

  labInfoName: {
    color: C.heading,
    fontSize: 13,
    fontWeight: "800",
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  sectionIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  sectionText: {
    flex: 1,
  },

  sectionNumber: {
    color: C.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
    marginBottom: 3,
  },

  sectionTitle: {
    color: C.heading,
    fontSize: 15,
    fontWeight: "800",
  },

  sectionSubtitle: {
    color: C.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },

  sectionDivider: {
    height: 1,
    backgroundColor: "#EDF1F7",
    marginTop: 16,
    marginBottom: 18,
  },

  sectionSpacing: {
    marginTop: 28,
  },

  label: {
    color: C.heading,
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 12,
  },

  required: {
    color: C.red,
  },

  error: {
    color: C.red,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 8,
  },

  dateField: {
    marginTop: 18,
  },

  hintRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 4,
  },

  hintText: {
    color: C.muted,
    fontSize: 11,
    lineHeight: 18,
    flex: 1,
  },

  timeRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },

  timeColumn: {
    flexDirection: "column",
    gap: 0,
  },

  timeField: {
    flex: 1,
    minWidth: 0,
  },

  timeArrow: {
    width: 18,
    alignItems: "center",
    paddingTop: 39,
  },

  timeHint: {
    color: C.muted,
    fontSize: 11,
    marginTop: 3,
    lineHeight: 17,
  },

  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#E8EFFF",
    padding: 14,
    borderRadius: 14,
    gap: 10,
    marginTop: 26,
  },

  noticeText: {
    color: C.body,
    fontSize: 11,
    lineHeight: 19,
    flex: 1,
  },

  saveError: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    backgroundColor: "#FFE8E8",
    borderRadius: 13,
    padding: 12,
    marginTop: 15,
  },

  saveErrorText: {
    color: C.red,
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },

  savingText: {
    color: C.blue,
    textAlign: "center",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 14,
  },
});
