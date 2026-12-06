
import React from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";

import {
  formatDate,
  formatDateTime,
  type GuruRequest,
} from "../../lib/guruRequests";

import HistoryInfoRow from "../Molecules/HistoryInfoRow";
import HistoryStatusBadge from "../Molecules/HistoryStatusBadge";

type Props = {
  visible: boolean;
  request: GuruRequest | null;
  onClose: () => void;
};

const C = {
  navy: "#173B91",
  blue: "#2859D8",
  white: "#FFFFFF",
  background: "#F0F4FC",
  heading: "#132445",
  body: "#43536A",
  muted: "#74829A",
  border: "#E2E9F5",
};

const STATUS_NOTE = {
  Pending: {
    bg: "#FFF3DF",
    fg: "#B7791F",
    icon: "time-outline",
    title: "Menunggu Persetujuan",
    text: "Pengajuan kamu sedang menunggu persetujuan laboran.",
  },
  Disetujui: {
    bg: "#E1F7EB",
    fg: "#168452",
    icon: "checkmark-circle-outline",
    title: "Pengajuan Disetujui",
    text: "Pengajuan disetujui. Gunakan laboratorium sesuai tanggal dan jam yang diajukan.",
  },
  Ditolak: {
    bg: "#FFE8E8",
    fg: "#CE4653",
    icon: "close-circle-outline",
    title: "Pengajuan Ditolak",
    text: "Pengajuan ditolak oleh laboran.",
  },
} as const;

export default function GuruRequestDetailModal({
  visible,
  request,
  onClose,
}: Props) {
  if (!request) return null;

  const note = STATUS_NOTE[request.bookingStatus];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        {/* TUTUP SAAT BACKDROP DITEKAN */}
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Tutup detail pengajuan"
        />

        <View style={styles.modal}>
          <View style={styles.handle} />

          {/* HEADER */}
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <Text style={styles.title}>
                Detail Pengajuan
              </Text>

              <Text
                style={styles.id}
                numberOfLines={2}
              >
                {request.id}
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Tutup detail"
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="close"
                size={21}
                color={C.body}
              />
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
          >
            {/* IDENTITAS LAB */}
            <View style={styles.labHero}>
              <View style={styles.heroCircle} />

              <View style={styles.labTopRow}>
                <View style={styles.labIcon}>
                  <MaterialCommunityIcons
                    name={request.icon}
                    size={26}
                    color={C.white}
                  />
                </View>

                <View style={styles.labInfo}>
                  <Text
                    style={styles.labName}
                    numberOfLines={3}
                  >
                    {request.lab}
                  </Text>

                  <View style={styles.roomRow}>
                    <Ionicons
                      name="location-outline"
                      size={15}
                      color="#C8DCFF"
                    />

                    <Text
                      style={styles.labRoom}
                      numberOfLines={2}
                    >
                      {request.labRoom}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.statusRow}>
                <HistoryStatusBadge
                  status={request.bookingStatus}
                />
              </View>
            </View>

            {/* STATUS PENGAJUAN */}
            <View
              style={[
                styles.noteBox,
                { backgroundColor: note.bg },
              ]}
            >
              <View
                style={[
                  styles.noteIcon,
                  {
                    backgroundColor:
                      "rgba(255,255,255,0.55)",
                  },
                ]}
              >
                <Ionicons
                  name={
                    note.icon as React.ComponentProps<
                      typeof Ionicons
                    >["name"]
                  }
                  size={22}
                  color={note.fg}
                />
              </View>

              <View style={styles.noteContent}>
                <Text
                  style={[
                    styles.noteTitle,
                    { color: note.fg },
                  ]}
                >
                  {note.title}
                </Text>

                <Text
                  style={[
                    styles.noteText,
                    { color: note.fg },
                  ]}
                >
                  {note.text}
                </Text>
              </View>
            </View>

            {/* ALASAN PENOLAKAN */}
            {request.bookingStatus === "Ditolak" && (
              <View style={styles.rejectionBox}>
                <View style={styles.rejectionHeading}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={19}
                    color="#B91C1C"
                  />

                  <Text style={styles.rejectionTitle}>
                    Alasan Penolakan
                  </Text>
                </View>

                <Text style={styles.rejectionText}>
                  {request.rejectionReason ??
                    "Laboran tidak menuliskan alasan."}
                </Text>
              </View>
            )}

            {/* DETAIL PEMINJAMAN */}
            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <View style={styles.sectionAccent} />

                <Text style={styles.sectionTitle}>
                  Informasi Peminjaman
                </Text>
              </View>

              <View style={styles.informationCard}>
                <HistoryInfoRow
                  label="Tanggal"
                  value={formatDate(
                    request.dateRaw,
                    true
                  )}
                />

                <View style={styles.divider} />

                <HistoryInfoRow
                  label="Waktu"
                  value={request.time}
                />

                <View style={styles.divider} />

                <HistoryInfoRow
                  label="Kelas"
                  value={request.className}
                />

                <View style={styles.divider} />

                <HistoryInfoRow
                  label="Mata Pelajaran"
                  value={request.subject}
                />

                <View style={styles.divider} />

                <HistoryInfoRow
                  label="Jumlah Siswa"
                  value={`${request.studentCount} siswa`}
                />

                <View style={styles.divider} />

                <HistoryInfoRow
                  label="Keperluan"
                  value={request.purpose}
                />

                <View style={styles.divider} />

                <HistoryInfoRow
                  label="Diajukan Pada"
                  value={formatDateTime(
                    request.createdAt
                  )}
                />
              </View>
            </View>
          </ScrollView>

          {/* TOMBOL STICKY */}
          <View style={styles.footer}>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Tutup detail pengajuan"
              style={({ pressed }) => [
                styles.closeAction,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.closeActionText}>
                Tutup Detail
              </Text>

              <Ionicons
                name="checkmark"
                size={19}
                color={C.white}
              />
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(14,29,62,0.56)",
  },

  backdrop: {
    ...StyleSheet.absoluteFill,
  },

  modal: {
    width: "100%",
    maxWidth: 560,
    maxHeight: "88%",
    alignSelf: "center",
    backgroundColor: C.background,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingTop: 11,
    overflow: "hidden",
  },

  handle: {
    width: 42,
    height: 5,
    borderRadius: 5,
    backgroundColor: "#D2DBEA",
    alignSelf: "center",
    marginBottom: 14,
  },

  // HEADER
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 19,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },

  headerContent: {
    flex: 1,
    minWidth: 0,
  },

  title: {
    color: C.heading,
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: -0.5,
  },

  id: {
    color: C.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },

  closeButton: {
    width: 41,
    height: 41,
    borderRadius: 13,
    backgroundColor: "#E6EDFA",
    alignItems: "center",
    justifyContent: "center",
  },

  pressed: {
    opacity: 0.76,
  },

  scroll: {
    flexShrink: 1,
  },

  scrollContent: {
    paddingHorizontal: 17,
    paddingTop: 18,
    paddingBottom: 20,
  },

  // HERO LAB
  labHero: {
    backgroundColor: C.navy,
    borderRadius: 20,
    padding: 18,
    overflow: "hidden",
  },

  heroCircle: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    right: -64,
    top: -68,
    backgroundColor: "rgba(93,160,255,0.2)",
  },

  labTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  labIcon: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.17)",
    alignItems: "center",
    justifyContent: "center",
  },

  labInfo: {
    flex: 1,
    minWidth: 0,
  },

  labName: {
    color: C.white,
    fontSize: 17,
    fontWeight: "800",
    lineHeight: 23,
  },

  roomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 7,
  },

  labRoom: {
    flex: 1,
    color: "#C8DCFF",
    fontSize: 11,
    lineHeight: 17,
  },

  statusRow: {
    alignSelf: "flex-start",
    marginTop: 17,
  },

  // STATUS NOTE
  noteBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
    borderRadius: 16,
    padding: 14,
    marginTop: 14,
  },

  noteIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  noteContent: {
    flex: 1,
    minWidth: 0,
  },

  noteTitle: {
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 6,
  },

  noteText: {
    fontSize: 11,
    lineHeight: 18,
    fontWeight: "500",
  },

  // REJECTION
  rejectionBox: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 15,
    padding: 14,
    marginTop: 13,
  },

  rejectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },

  rejectionTitle: {
    color: "#B91C1C",
    fontSize: 13,
    fontWeight: "800",
  },

  rejectionText: {
    color: "#7F1D1D",
    fontSize: 12,
    lineHeight: 19,
  },

  // INFORMATION
  section: {
    marginTop: 24,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },

  sectionAccent: {
    width: 4,
    height: 21,
    borderRadius: 4,
    backgroundColor: C.blue,
  },

  sectionTitle: {
    color: C.heading,
    fontSize: 16,
    fontWeight: "800",
  },

  informationCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 15,
    paddingVertical: 3,
  },

  divider: {
    height: 1,
    backgroundColor: "#EDF1F7",
  },

  // FOOTER
  footer: {
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingHorizontal: 17,
    paddingTop: 12,
    paddingBottom:
      Platform.OS === "ios" ? 26 : 16,
  },

  closeAction: {
    minHeight: 49,
    backgroundColor: C.blue,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  closeActionText: {
    color: C.white,
    fontSize: 13,
    fontWeight: "800",
  },
});
