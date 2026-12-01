
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import EventDatePicker from "../components/EventDatePicker";
import EventLocationPicker from "../components/EventLocationPicker";
import type { EventCoordinates } from "../components/EventLocationMap.types";
import BottomNav from "../components/BottomNav";
import { useAuthStore } from "../store/authStore";

const API_URL = (
  process.env.EXPO_PUBLIC_API_URL ??
  "http://localhost:3000/api/v1"
).replace(/\/$/, "");

const categories = [
  "Food & café",
  "Plein air",
  "Culture",
  "Sport",
  "Jeux",
  "Musique",
  "Autre",
];

export default function CreateEvent() {
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const token = useAuthStore((state) => state.token);
  const initialLocation = useAuthStore((state) => state.location);
  const [nom, setNom] = useState("");
  const [categorie, setCategorie] = useState("Food & café");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date());
  const [debut, setDebut] = useState(() => {
    const d = new Date();
    d.setHours(14, 0, 0, 0);
    return d;
  });
  const [fin, setFin] = useState(() => {
    const d = new Date();
    d.setHours(16, 0, 0, 0);
    return d;
  });
  const [adresse, setAdresse] = useState("");
  const [location, setLocation] = useState<EventCoordinates | null>(null);
  const [places, setPlaces] = useState("6");
  const [participation, setParticipation] = useState("Gratuit");
  const [visible, setVisible] = useState(true);
  const [acces, setAcces] = useState<"Libre" | "Sur validation">("Libre");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const publier = async () => {
    if (loading) return;

    setMessage("");
    setSuccess(false);

    if (
      !nom.trim() ||
      !description.trim() ||
      !adresse.trim()
    ) {
      setMessage("Remplis tous les champs obligatoires.");
      return;
    }

    if (!location) {
      setMessage("Choisis le point du lieu sur la carte.");
      return;
    }

    const nbPlaces = Number(places);

    if (
      !Number.isInteger(nbPlaces) ||
      nbPlaces < 2 ||
      nbPlaces > 1000
    ) {
      setMessage("Choisis entre 2 et 1000 places.");
      return;
    }

    const dateDebut = new Date(date);
    dateDebut.setHours(debut.getHours(), debut.getMinutes(), 0, 0);
    const dateFin = new Date(date);
    dateFin.setHours(fin.getHours(), fin.getMinutes(), 0, 0);

    if (
      !Number.isFinite(dateDebut.getTime()) ||
      !Number.isFinite(dateFin.getTime()) ||
      dateDebut <= new Date() ||
      dateFin <= dateDebut
    ) {
      setMessage("Vérifie la date et les horaires de l'événement.");
      return;
    }

    setLoading(true);

    try {
      if (!token) {
        throw new Error("Ta session est introuvable. Reconnecte-toi puis réessaie.");
      }

      const evenement = {
        titre: nom.trim(),
        description: description.trim(),
        adresse: adresse.trim(),
        latitude: location.latitude,
        longitude: location.longitude,
        date_debut: dateDebut.toISOString(),
        date_fin: dateFin.toISOString(),
        nb_places_max: nbPlaces,
        type_acces:
          acces === "Libre" ? "public" : "sur_validation",
        tag_ids: [],
      };

      const response = await fetch(`${API_URL}/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(evenement),
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Ta session a expiré. Reconnecte-toi pour publier.");
        }

        const apiMessage = result?.message;
        const erreur = Array.isArray(apiMessage)
          ? apiMessage.join(", ")
          : apiMessage || "Impossible de créer l'événement.";

        throw new Error(`Erreur ${response.status} : ${erreur}`);
      }

      setSuccess(true);
      setMessage("Ton événement a été créé avec succès !");
    } catch (error) {
      setSuccess(false);
      setMessage(
        error instanceof Error
          ? error.message
          : "Impossible de contacter le serveur."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, wide && styles.contentWide]}
        keyboardShouldPersistTaps="handled"
      >
      <View style={styles.header}>
        <TouchableOpacity accessibilityLabel="Retour" style={styles.headerIcon} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={19} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Créer un événement</Text>
        <TouchableOpacity accessibilityLabel="Fermer" style={styles.headerIcon} onPress={() => router.replace("/(tabs)/events")}>
          <Ionicons name="close" size={20} color={COLORS.muted} />
        </TouchableOpacity>
      </View>
      <Text style={styles.title}>Les bons moments commencent avec toi.</Text>
      <Text style={styles.subtitle}>
        Propose une idée. On s'occupe de faire venir les bonnes personnes.
      </Text>
      <View style={[styles.formLayout, wide && styles.formLayoutWide]}>
      <View style={styles.formColumn}>
      <View style={[styles.cover, wide && styles.coverWide]}>
        <Ionicons name="image-outline" size={32} color={COLORS.muted} />
        <Text style={styles.coverText}>Photo de couverture</Text>
        <Text style={styles.smallText}>Ajout de photo non disponible</Text>
      </View>

      <Text style={styles.label}>Nom de l'événement *</Text>
      <TextInput
        style={styles.input}
        placeholder="Café & nouvelles têtes"
        placeholderTextColor={COLORS.muted}
        value={nom}
        onChangeText={setNom}
      />

      <Text style={styles.label}>Catégorie *</Text>
      <View style={styles.rowWrap}>
        {categories.map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => setCategorie(item)}
            style={[
              styles.chip,
              categorie === item && styles.selected,
            ]}
          >
            <Text
              style={[
                styles.chipText,
                categorie === item && styles.selectedText,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Description *</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Décris ton événement..."
        placeholderTextColor={COLORS.muted}
        value={description}
        onChangeText={setDescription}
        multiline
        textAlignVertical="top"
      />

      </View>
      <View style={styles.formColumn}>
      <Text style={styles.label}>Date *</Text>

      <EventDatePicker
        mode="date"
        value={date}
        onChange={setDate}
      />

      <View style={styles.row}>
        <View style={styles.half}>
          <Text style={styles.label}>Début *</Text>
          <EventDatePicker
            mode="time"
            value={debut}
            onChange={setDebut}
          />
        </View>

        <View style={styles.half}>
          <Text style={styles.label}>Fin *</Text>
          <EventDatePicker
            mode="time"
            value={fin}
            onChange={setFin}
          />
        </View>
      </View>

      <Text style={styles.label}>Lieu et adresse *</Text>
      <TextInput
        style={styles.input}
        placeholder="Nom du lieu, rue, ville..."
        placeholderTextColor={COLORS.muted}
        value={adresse}
        onChangeText={setAdresse}
      />

      <EventLocationPicker
        value={location}
        initialLocation={initialLocation}
        onChange={setLocation}
      />

      <View style={styles.row}>
        <View style={styles.half}>
          <Text style={styles.label}>Places au total *</Text>
          <TextInput
            style={styles.input}
            value={places}
            onChangeText={setPlaces}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.half}>
          <Text style={styles.label}>Participation</Text>
          <TextInput
            style={styles.input}
            value={participation}
            onChangeText={setParticipation}
          />
        </View>
      </View>

      <View style={styles.switchRow}>
        <Ionicons name="people-outline" size={22} color={COLORS.accent} />
        <View style={{ flex: 1 }}>
          <Text style={styles.switchTitle}>
            Visible par la communauté
          </Text>
          <Text style={styles.smallText}>
            Tout le monde peut voir cet événement.
          </Text>
        </View>

        <TouchableOpacity
          accessibilityRole="switch"
          accessibilityLabel="Visible par la communauté"
          accessibilityState={{ checked: visible }}
          activeOpacity={0.85}
          onPress={() => setVisible((previous) => !previous)}
          style={[styles.toggle, visible && styles.toggleActive]}
        >
          <View style={styles.toggleThumb} />
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Type d'accès *</Text>
      <View style={styles.rowWrap}>
        {(["Libre", "Sur validation"] as const).map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => setAcces(item)}
            style={[
              styles.chip,
              acces === item && styles.selected,
            ]}
          >
            <Text
              style={[
                styles.chipText,
                acces === item && styles.selectedText,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      </View>
      </View>
      <TouchableOpacity
        style={[
          styles.button,
          loading && styles.disabledButton,
        ]}
        onPress={publier}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <>
            <Ionicons
              name="arrow-up-outline"
              size={20}
              color="#FFF"
            />
            <Text style={styles.buttonText}>
              Publier mon événement
            </Text>
          </>
        )}
      </TouchableOpacity>

      {message !== "" && (
        <View
          style={[
            styles.messageBox,
            {
              borderColor: success ? "#25745C" : "#B72D38",
            },
          ]}
        >
          <Text style={styles.messageText}>{message}</Text>
        </View>
      )}

      {success && (
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.replace("/(tabs)/events")}
        >
          <Text style={styles.backText}>
            Voir mes événements →
          </Text>
        </TouchableOpacity>
      )}
      </ScrollView>
      <BottomNav />
    </View>
  );
}

// Charte Tempize : prune officiel et neutres adaptés au mode sombre.
const COLORS = {
  primary: "#931269",
  background: "#19151A",
  surface: "#292129",
  border: "#41343E",
  text: "#FAF7F4",
  muted: "#B4A7B0",
  accent: "#E3A0CD",
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { width: "100%", maxWidth: 560, alignSelf: "center", paddingHorizontal: 20, paddingTop: 16, paddingBottom: 28 },
  contentWide: { maxWidth: 1160, paddingHorizontal: 40, paddingTop: 24 },
  formLayout: { gap: 0 },
  formLayoutWide: { flexDirection: "row", alignItems: "flex-start", gap: 32 },
  formColumn: { flex: 1, minWidth: 0 },
  coverWide: { height: 210 },
  toggle: { width: 52, height: 32, borderRadius: 16, padding: 4, backgroundColor: COLORS.border, justifyContent: "center", alignItems: "flex-start", flexShrink: 0 },
  toggleActive: { backgroundColor: COLORS.primary, alignItems: "flex-end" },
  toggleThumb: { width: 24, height: 24, borderRadius: 12, backgroundColor: "#FFFFFF" },
  header: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 20 },
  headerIcon: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, color: COLORS.text, fontSize: 15, fontWeight: "700" },
  title: { color: COLORS.text, fontSize: 27, lineHeight: 31, fontWeight: "800", letterSpacing: -0.6, marginBottom: 6 },
  subtitle: { color: COLORS.muted, fontSize: 13, lineHeight: 18, marginBottom: 16 },
  cover: { height: 146, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, alignItems: "center", justifyContent: "center", overflow: "hidden", marginBottom: 4 },
  coverText: { color: COLORS.text, fontSize: 13, fontWeight: "600", marginTop: 6 },
  label: { color: COLORS.text, fontSize: 13, fontWeight: "500", marginBottom: 6, marginTop: 14 },
  input: { backgroundColor: COLORS.surface, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, minHeight: 44, fontSize: 14 },
  multiline: { minHeight: 88 },
  row: { flexDirection: "row", gap: 12 },
  half: { flex: 1, minWidth: 0 },
  rowWrap: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 22 },
  selected: { backgroundColor: "#3B2335", borderColor: COLORS.accent },
  chipText: { color: COLORS.text, fontSize: 12 },
  selectedText: { color: COLORS.accent, fontWeight: "600" },
  switchRow: { marginTop: 16, flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: COLORS.surface, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border },
  switchTitle: { color: COLORS.text, fontSize: 13, fontWeight: "600" },
  smallText: { color: COLORS.muted, fontSize: 12, lineHeight: 17, marginTop: 3 },
  sectionCard: { marginTop: 18, padding: 14, borderRadius: 12, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, gap: 9 },
  sectionTitle: { color: COLORS.text, fontSize: 15, fontWeight: "700" },
  button: { backgroundColor: COLORS.primary, minHeight: 50, padding: 12, borderRadius: 12, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8, marginTop: 18 },
  disabledButton: { opacity: 0.6 },
  buttonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  messageBox: { backgroundColor: COLORS.surface, borderWidth: 1, borderRadius: 12, padding: 12, marginTop: 12 },
  messageText: { color: COLORS.text, fontSize: 14, textAlign: "center" },
  backButton: { alignItems: "center", marginTop: 16, paddingVertical: 10 },
  backText: { color: COLORS.accent, fontSize: 14, fontWeight: "700" },
});
