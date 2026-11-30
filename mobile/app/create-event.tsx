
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
import AsyncStorage from "@react-native-async-storage/async-storage";
import EventDatePicker from "../components/EventDatePicker";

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
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [places, setPlaces] = useState("6");
  const [participation, setParticipation] = useState("Gratuit");
  const [visible, setVisible] = useState(true);
  const [acces, setAcces] = useState<"Libre" | "Sur validation">("Libre");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  // Connexion si aucun token n'est disponible
  const connecter = async (): Promise<string> => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email.trim(),
        mot_de_passe: password,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.access_token) {
      throw new Error(
        Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message || "Identifiants incorrects."
      );
    }

    const token: string = data.access_token;
    await AsyncStorage.setItem("tempize_token", token);

    return token;
  };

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

    const lat = Number(latitude.replace(",", "."));
    const lon = Number(longitude.replace(",", "."));

    if (
      !latitude.trim() ||
      !longitude.trim() ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      setMessage("Renseigne des coordonnées GPS valides.");
      return;
    }

    setLoading(true);

    try {
      let token = await AsyncStorage.getItem("tempize_token");

      if (!token) {
        if (!email.trim() || !password) {
          throw new Error(
            "Renseigne ton email et ton mot de passe."
          );
        }

        token = await connecter();
      }

      const evenement = {
        titre: nom.trim(),
        description: description.trim(),
        adresse: adresse.trim(),
        latitude: lat,
        longitude: lon,
        date_debut: dateDebut.toISOString(),
        date_fin: dateFin.toISOString(),
        nb_places_max: nbPlaces,
        type_acces:
          acces === "Libre" ? "public" : "sur_validation",
        tag_ids: [],
      };

      const envoyer = (jwt: string) =>
        fetch(`${API_URL}/events`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${jwt}`,
          },
          body: JSON.stringify(evenement),
        });

      let response = await envoyer(token);

      // Reconnexion si le token n'est plus valable
      if (response.status === 401) {
        await AsyncStorage.removeItem("tempize_token");

        if (!email.trim() || !password) {
          throw new Error(
            "Session expirée. Reconnecte-toi pour publier."
          );
        }

        token = await connecter();
        response = await envoyer(token);
      }

      const result = await response.json();

      if (!response.ok) {
        const erreur = Array.isArray(result.message)
          ? result.message.join(", ")
          : result.message || "Impossible de créer l'événement.";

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

      <View style={styles.row}>
        <View style={styles.half}>
          <Text style={styles.label}>Latitude *</Text>
          <TextInput
            style={styles.input}
            placeholder="48.8566"
            placeholderTextColor={COLORS.muted}
            value={latitude}
            onChangeText={setLatitude}
            keyboardType="numbers-and-punctuation"
          />
        </View>

        <View style={styles.half}>
          <Text style={styles.label}>Longitude *</Text>
          <TextInput
            style={styles.input}
            placeholder="2.3522"
            placeholderTextColor={COLORS.muted}
            value={longitude}
            onChangeText={setLongitude}
            keyboardType="numbers-and-punctuation"
          />
        </View>
      </View>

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
      <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>Connexion Tempize</Text>
      <Text style={styles.smallText}>
        Si tu es déjà connecté, laisse ces champs vides.
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Adresse email"
        placeholderTextColor={COLORS.muted}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Mot de passe"
        placeholderTextColor={COLORS.muted}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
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
