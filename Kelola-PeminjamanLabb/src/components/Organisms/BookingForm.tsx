
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";

import LabDropdown, {
  type Laboratory,
} from "../Molecules/LabDropdown";

import DateInput from "../Molecules/DateInput";
import TimeRangeInput from "../Molecules/TimeRangeInput";
import BookingTextInput from "../Molecules/BookingTextInput";

import { supabase } from "../../lib/supabase";

const C = {
  navy: "#173B91",
  blue: "#2859D8",
  cyan: "#0F9488",
  amber: "#DB8423",
  white: "#FFFFFF",
  background: "#F0F4FC",
  heading: "#132445",
  body: "#43536A",
  muted: "#74829A",
  border: "#E2E9F5",
  red: "#CE4653",
};

export type BookingFormData = {
  lab: Laboratory | null;
  date: string;
  startTime: string;
  endTime: string;
  className: string;
  subject: string;
  studentCount: string;
  purpose: string;
};

type BookingErrors = {
  [key: string]: string;
};

type Props = {
  onSubmit: (
    data: BookingFormData
  ) => void | Promise<void>;
};

// ==================== VALIDATION ====================

const isValidTime = (time: string) =>
  /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

function validateBooking(
  data: BookingFormData
): BookingErrors {
  const errors: BookingErrors = {};

  if (!data.lab) {
    errors.lab =
      "Pilih laboratorium terlebih dahulu.";
  }

  if (!data.date) {
    errors.date =
      "Tanggal peminjaman wajib diisi.";
  } else if (
    !/^\d{4}-\d{2}-\d{2}$/.test(data.date)
  ) {
    errors.date =
      "Gunakan format YYYY-MM-DD.";
  } else {
    const [year, month, day] = data.date
      .split("-")
      .map(Number);

    const selectedDate = new Date(
      year,
      month - 1,
      day
    );

    const validDate =
      selectedDate.getFullYear() === year &&
      selectedDate.getMonth() === month - 1 &&
      selectedDate.getDate() === day;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!validDate) {
      errors.date = "Tanggal tidak valid.";
    } else if (selectedDate < today) {
      errors.date =
        "Tanggal tidak boleh sudah lewat.";
    }
  }

  if (!isValidTime(data.startTime)) {
    errors.time =
      "Jam mulai harus menggunakan format HH:MM.";
  } else if (!isValidTime(data.endTime)) {
    errors.time =
      "Jam selesai harus menggunakan format HH:MM.";
  } else if (
    data.startTime >= data.endTime
  ) {
    errors.time =
      "Jam selesai harus setelah jam mulai.";
  }

  if (!data.className.trim()) {
    errors.className = "Kelas wajib diisi.";
  }

  if (!data.subject.trim()) {
    errors.subject =
      "Mata pelajaran wajib diisi.";
  }

  const count = Number(data.studentCount);

  if (
    !data.studentCount ||
    !Number.isInteger(count) ||
    count < 1
  ) {
    errors.studentCount =
      "Masukkan jumlah siswa yang valid.";
  } else if (
    data.lab &&
    count > data.lab.capacity
  ) {
    errors.studentCount =
      `Kapasitas laboratorium maksimal ` +
      `${data.lab.capacity} siswa.`;
  }

  if (!data.purpose.trim()) {
    errors.purpose =
      "Keperluan peminjaman wajib diisi.";
  }

  return errors;
}

// ==================== SECTION HEADER ====================

type SectionHeadingProps = {
  number: string;
  title: string;
  description: string;
  icon: React.ComponentProps<
    typeof MaterialCommunityIcons
  >["name"];
  tint: string;
  foreground: string;
};

function SectionHeading({
  number,
  title,
  description,
  icon,
  tint,
  foreground,
}: SectionHeadingProps) {
  return (
    <View style={styles.sectionHeading}>
      <View
        style={[
          styles.sectionIcon,
          { backgroundColor: tint },
        ]}
      >
        <MaterialCommunityIcons
          name={icon}
          size={23}
          color={foreground}
        />
      </View>

      <View style={styles.sectionHeadingContent}>
        <Text style={styles.sectionEyebrow}>
          LANGKAH {number}
        </Text>

        <Text style={styles.sectionTitle}>
          {title}
        </Text>

        <Text style={styles.sectionDescription}>
          {description}
        </Text>
      </View>
    </View>
  );
}

// ==================== BOOKING FORM ====================

export default function BookingForm({
  onSubmit,
}: Props) {
  const [lab, setLab] =
    useState<Laboratory | null>(null);

  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [className, setClassName] = useState("");
  const [subject, setSubject] = useState("");
  const [studentCount, setStudentCount] =
    useState("");
  const [purpose, setPurpose] = useState("");

  const [errors, setErrors] =
    useState<BookingErrors>({});

  const [laboratories, setLaboratories] =
    useState<Laboratory[]>([]);

  const [loadingLabs, setLoadingLabs] =
    useState(true);

  const [loadError, setLoadError] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const submitLock = useRef(false);

  const fadeAnim = useRef(
    new Animated.Value(0)
  ).current;

  const slideAnim = useRef(
    new Animated.Value(15)
  ).current;

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    animation.start();
    return () => animation.stop();
  }, [fadeAnim, slideAnim]);

  // ==================== MESSAGES ====================

  const showMessage = (
    title: string,
    message: string
  ) => {
    if (
      Platform.OS === "web" &&
      typeof window !== "undefined"
    ) {
      window.alert(`${title}\n\n${message}`);
      return;
    }

    Alert.alert(title, message);
  };

  // ==================== FETCH LABS ====================

  const fetchLaboratories =
    useCallback(async () => {
      setLoadingLabs(true);
      setLoadError(false);

      try {
        const { data, error } = await supabase
          .from("laboratorium")
          .select(
            "id_lab, nama_lab, kapasitas"
          )
          .order("nama_lab", {
            ascending: true,
          });

        if (error) throw error;

        const mappedLabs: Laboratory[] = (
          data ?? []
        ).map((item) => ({
          id: String(item.id_lab),
          name: item.nama_lab,
          capacity: Number(item.kapasitas),
        }));

        setLaboratories(mappedLabs);

        // Hindari mempertahankan pilihan lab
        // yang sudah tidak ada dalam hasil query.
        setLab((previous) => {
          if (!previous) return null;

          return (
            mappedLabs.find(
              (item) => item.id === previous.id
            ) ?? null
          );
        });
      } catch (error) {
        console.error(
          "Gagal mengambil laboratorium:",
          error
        );

        setLoadError(true);
      } finally {
        setLoadingLabs(false);
      }
    }, []);

  useEffect(() => {
    fetchLaboratories();
  }, [fetchLaboratories]);

  // ==================== HELPER ====================

  const clearError = (field: string) => {
    setErrors((previous) => ({
      ...previous,
      [field]: "",
    }));
  };

  const handleSelectLab = (
    selected: Laboratory
  ) => {
    setLab(selected);
    clearError("lab");

    const count = Number(studentCount);

    if (
      studentCount &&
      count > selected.capacity
    ) {
      setErrors((previous) => ({
        ...previous,
        studentCount:
          `Kapasitas laboratorium maksimal ` +
          `${selected.capacity} siswa.`,
      }));
    } else {
      clearError("studentCount");
    }
  };

  // ==================== SUBMIT ====================

  const handleSubmit = async () => {
    if (submitLock.current) return;

    if (loadingLabs) {
      showMessage(
        "Mohon Tunggu",
        "Daftar laboratorium masih dimuat."
      );
      return;
    }

    if (loadError) {
      showMessage(
        "Gagal Memuat Laboratorium",
        "Muat ulang daftar laboratorium sebelum mengirim pengajuan."
      );
      return;
    }

    if (laboratories.length === 0) {
      showMessage(
        "Laboratorium Tidak Tersedia",
        "Belum ada data laboratorium yang dapat dipilih."
      );
      return;
    }

    const formData: BookingFormData = {
      lab,
      date,
      startTime,
      endTime,
      className,
      subject,
      studentCount,
      purpose,
    };

    const validationErrors =
      validateBooking(formData);

    setErrors(validationErrors);

    if (
      Object.keys(validationErrors).length > 0
    ) {
      showMessage(
        "Periksa Kembali Formulir",
        "Masih ada data yang belum sesuai. Silakan periksa bagian yang ditandai."
      );
      return;
    }

    submitLock.current = true;
    setSubmitting(true);

    try {
      await onSubmit(formData);
    } catch (error) {
      // Halaman induk dapat menangani
      // error RPC dan menampilkan pesannya.
      console.error(
        "Gagal mengirim pengajuan:",
        error
      );
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  };

  const submitDisabled =
    submitting ||
    loadingLabs ||
    loadError ||
    laboratories.length === 0;

  // ==================== RENDER ====================

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [
            { translateY: slideAnim },
          ],
        },
      ]}
    >
      {/* LANGKAH 01 */}
      <View style={styles.formCard}>
        <SectionHeading
          number="01"
          title="Laboratorium & Jadwal"
          description="Tentukan fasilitas dan waktu penggunaan."
          icon="monitor-dashboard"
          tint="#E8EFFF"
          foreground={C.blue}
        />

        <View style={styles.sectionDivider} />

        {loadingLabs ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator
              size="small"
              color={C.blue}
            />

            <Text style={styles.loadingText}>
              Memuat daftar laboratorium...
            </Text>
          </View>
        ) : loadError ? (
          <View style={styles.loadErrorCard}>
            <Ionicons
              name="alert-circle-outline"
              size={21}
              color={C.red}
            />

            <View style={styles.loadErrorContent}>
              <Text style={styles.loadErrorTitle}>
                Laboratorium gagal dimuat
              </Text>

              <Text style={styles.loadErrorText}>
                Periksa koneksi dan coba kembali.
              </Text>

              <Pressable
                onPress={fetchLaboratories}
                accessibilityRole="button"
                style={styles.retryButton}
              >
                <Ionicons
                  name="refresh-outline"
                  size={16}
                  color={C.blue}
                />

                <Text style={styles.retryText}>
                  Muat ulang
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <LabDropdown
            laboratories={laboratories}
            selectedLab={lab}
            onSelect={handleSelectLab}
            error={errors.lab}
          />
        )}

        <DateInput
          value={date}
          onChange={(value) => {
            setDate(value);
            clearError("date");
          }}
          error={errors.date}
        />

        <TimeRangeInput
          startTime={startTime}
          endTime={endTime}
          onChangeStart={(value) => {
            setStartTime(value);
            clearError("time");
          }}
          onChangeEnd={(value) => {
            setEndTime(value);
            clearError("time");
          }}
          error={errors.time}
        />
      </View>

      {/* LANGKAH 02 */}
      <View style={styles.formCard}>
        <SectionHeading
          number="02"
          title="Informasi Pembelajaran"
          description="Masukkan kelas, mata pelajaran, dan jumlah peserta."
          icon="school-outline"
          tint="#E1F7F3"
          foreground={C.cyan}
        />

        <View style={styles.sectionDivider} />

        <BookingTextInput
          label="Kelas"
          required
          value={className}
          onChangeText={(value) => {
            setClassName(value);
            clearError("className");
          }}
          placeholder="Contoh: XI TKJ 1"
          error={errors.className}
        />

        <BookingTextInput
          label="Mata Pelajaran"
          required
          value={subject}
          onChangeText={(value) => {
            setSubject(value);
            clearError("subject");
          }}
          placeholder="Contoh: Administrasi Sistem Jaringan"
          error={errors.subject}
        />

        <BookingTextInput
          label="Jumlah Siswa"
          required
          value={studentCount}
          onChangeText={(value) => {
            const numericValue = value.replace(
              /[^0-9]/g,
              ""
            );

            setStudentCount(numericValue);

            const count = Number(numericValue);

            if (
              numericValue &&
              lab &&
              count > lab.capacity
            ) {
              setErrors((previous) => ({
                ...previous,
                studentCount:
                  `Kapasitas laboratorium maksimal ` +
                  `${lab.capacity} siswa.`,
              }));
            } else {
              clearError("studentCount");
            }
          }}
          placeholder="Masukkan jumlah siswa"
          keyboardType="numeric"
          error={errors.studentCount}
        />

        {lab && (
          <View style={styles.capacityInfo}>
            <Ionicons
              name="people-outline"
              size={17}
              color={C.cyan}
            />

            <Text style={styles.capacityText}>
              Kapasitas {lab.name}: maksimal{" "}
              <Text style={styles.capacityStrong}>
                {lab.capacity} siswa
              </Text>
            </Text>
          </View>
        )}
      </View>

      {/* LANGKAH 03 */}
      <View style={styles.formCard}>
        <SectionHeading
          number="03"
          title="Keperluan Peminjaman"
          description="Jelaskan tujuan penggunaan laboratorium."
          icon="text-box-outline"
          tint="#FFF0E1"
          foreground={C.amber}
        />

        <View style={styles.sectionDivider} />

        <BookingTextInput
          label="Keperluan Peminjaman"
          required
          value={purpose}
          onChangeText={(value) => {
            setPurpose(value);
            clearError("purpose");
          }}
          placeholder="Jelaskan keperluan penggunaan laboratorium..."
          multiline
          numberOfLines={4}
          error={errors.purpose}
        />
      </View>

      {/* CATATAN */}
      <View style={styles.note}>
        <View style={styles.noteIcon}>
          <Ionicons
            name="information-circle-outline"
            size={21}
            color={C.blue}
          />
        </View>

        <Text style={styles.noteText}>
          Pastikan seluruh informasi sudah benar.
          Pengajuan yang dikirim akan menunggu
          persetujuan laboran.
        </Text>
      </View>

      {/* SUBMIT */}
      <Pressable
        onPress={handleSubmit}
        disabled={submitDisabled}
        accessibilityRole="button"
        accessibilityLabel="Kirim Pengajuan"
        accessibilityState={{
          disabled: submitDisabled,
          busy: submitting,
        }}
        style={({ pressed }) => [
          styles.submitButton,
          pressed && styles.pressed,
          submitDisabled && styles.disabledButton,
        ]}
      >
        {submitting ? (
          <>
            <ActivityIndicator
              size="small"
              color={C.white}
            />

            <Text style={styles.submitText}>
              Mengirim Pengajuan...
            </Text>
          </>
        ) : (
          <>
            <Ionicons
              name="send-outline"
              size={19}
              color={C.white}
            />

            <Text style={styles.submitText}>
              Kirim Pengajuan
            </Text>

            <Ionicons
              name="arrow-forward"
              size={20}
              color={C.white}
            />
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingBottom: 9,
    gap: 14,
  },

  formCard: {
    backgroundColor: C.white,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  sectionIcon: {
    width: 47,
    height: 47,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },

  sectionHeadingContent: {
    flex: 1,
    minWidth: 0,
  },

  sectionEyebrow: {
    color: C.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.9,
    marginBottom: 4,
  },

  sectionTitle: {
    color: C.heading,
    fontSize: 15,
    fontWeight: "800",
    lineHeight: 21,
  },

  sectionDescription: {
    color: C.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 3,
  },

  sectionDivider: {
    height: 1,
    backgroundColor: "#EDF1F7",
    marginTop: 16,
    marginBottom: 17,
  },

  loadingContainer: {
    minHeight: 75,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 11,
    marginBottom: 15,
  },

  loadingText: {
    color: C.muted,
    fontSize: 12,
  },

  loadErrorCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
    backgroundColor: "#FFF1F2",
    borderRadius: 13,
    padding: 13,
    marginBottom: 16,
  },

  loadErrorContent: {
    flex: 1,
  },

  loadErrorTitle: {
    color: "#B91C1C",
    fontSize: 12,
    fontWeight: "800",
  },

  loadErrorText: {
    color: C.body,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },

  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 7,
    marginTop: 11,
    minHeight: 30,
  },

  retryText: {
    color: C.blue,
    fontSize: 12,
    fontWeight: "800",
  },

  capacityInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: "#E1F7F3",
    borderRadius: 12,
    marginTop: 2,
  },

  capacityText: {
    flex: 1,
    color: C.body,
    fontSize: 11,
    lineHeight: 18,
  },

  capacityStrong: {
    color: C.cyan,
    fontWeight: "800",
  },

  note: {
    flexDirection: "row",
    gap: 11,
    backgroundColor: "#E8EFFF",
    borderRadius: 15,
    padding: 14,
  },

  noteIcon: {
    width: 29,
    alignItems: "center",
    paddingTop: 1,
  },

  noteText: {
    flex: 1,
    color: C.body,
    fontSize: 12,
    lineHeight: 19,
  },

  submitButton: {
    minHeight: 54,
    backgroundColor: C.blue,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 17,
    gap: 12,
    shadowColor: C.blue,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 3,
  },

  submitText: {
    color: C.white,
    fontSize: 14,
    fontWeight: "800",
  },

  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },

  disabledButton: {
    opacity: 0.55,
    shadowOpacity: 0,
    elevation: 0,
  },
});
