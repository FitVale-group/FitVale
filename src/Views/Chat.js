import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View, Button, SafeAreaView, TextInput, KeyboardAvoidingView, Platform, Image, ScrollView } from "react-native";
import { usePubNub } from "pubnub-react";
import { useRoute } from '@react-navigation/native';
import { getSession } from '../Services/session';

const COR_MINHA_MENSAGEM = "#6A11F5";
const COR_OUTRA_MENSAGEM = "#242529";

/** Converte o que chega do PubNub no formato usado na tela. */
const toMessage = (entry, timetoken) => ({
  id: entry.id,
  author: String(entry.author),
  content: entry.content,
  profileImage: entry.profileImage || null,
  timetoken: String(timetoken),
});

/** Chat em tempo real. Recebe por parâmetro { canal, contato } (vindos da lista de conversas). */
export const ChatView = () => {
  const { params } = useRoute();
  const canal = params?.canal;
  const pubnub = usePubNub();
  const scrollRef = useRef(null);

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [session, setSession] = useState(null);

  useEffect(() => {
    getSession().then(setSession);
  }, []);

  useEffect(() => {
    if (!session || !canal) return undefined;

    // "userId" identifica quem está conectado no PubNub (versões antigas usam setUUID)
    const meuId = String(session.userId);
    if (typeof pubnub.setUserId === 'function') pubnub.setUserId(meuId);
    else pubnub.setUUID(meuId);

    const addMessage = (msg) =>
      setMessages((atuais) => (atuais.some((m) => m.timetoken === msg.timetoken) ? atuais : [...atuais, msg]));

    const listener = {
      message: (envelope) => {
        if (envelope.channel === canal) addMessage(toMessage(envelope.message, envelope.timetoken));
      },
    };

    pubnub.addListener(listener);
    pubnub.subscribe({ channels: [canal] });

    pubnub.history({ channel: canal, count: 100 }, (status, response) => {
      if (status.error) {
        console.log("Erro ao buscar histórico do chat:", status);
        return;
      }
      const historico = response.messages.map((m) => toMessage(m.entry, m.timetoken));
      // junta com mensagens que chegaram enquanto o histórico carregava
      setMessages((atuais) => {
        const ids = new Set(historico.map((m) => m.timetoken));
        return [...historico, ...atuais.filter((m) => !ids.has(m.timetoken))];
      });
    });

    return () => {
      pubnub.removeListener(listener);
      pubnub.unsubscribe({ channels: [canal] });
    };
  }, [session, canal, pubnub]);

  const handleSubmit = () => {
    const texto = input.trim();
    if (!texto || !session || !canal) return;
    setInput("");

    pubnub.publish({
      channel: canal,
      message: {
        id: Math.random().toString(16).slice(2),
        content: texto,
        author: String(session.userId),
        profileImage: session.profileImage,
      },
    });
  };

  const meuId = session ? String(session.userId) : null;

  return (
    <SafeAreaView style={styles.outerContainer}>
      <KeyboardAvoidingView
        style={styles.innerContainer}
        behavior="height"
        keyboardVerticalOffset={Platform.select({ ios: 78, android: 0 })}
      >
        <ScrollView
          style={styles.topContainer}
          contentContainerStyle={styles.messagesContent}
          ref={scrollRef}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map(message => {
            const minha = message.author === meuId;
            return (
              <View
                key={message.timetoken}
                style={[
                  styles.messageContainer,
                  { backgroundColor: minha ? COR_MINHA_MENSAGEM : COR_OUTRA_MENSAGEM },
                  { alignSelf: minha ? "flex-end" : "flex-start" }
                ]}
              >
                <View style={styles.avatar}>
                  {message.profileImage ? (
                    <Image source={{ uri: message.profileImage }} style={styles.avatarImage} />
                  ) : (
                    <Text style={styles.avatarImage}>{message.author}</Text>
                  )}
                </View>
                <View style={styles.messageContent}>
                  <Text style={{ color: "#fff" }}>{message.content}</Text>
                </View>
              </View>
            );
          })}
        </ScrollView>
        <View style={styles.bottomContainer}>
          <TextInput
            style={styles.textInput}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={handleSubmit}
            returnKeyType="send"
            enablesReturnKeyAutomatically={true}
            placeholder="Digite sua mensagem..."
            placeholderTextColor={"#696969"}
          />
          <View style={styles.submitButton}>
            {input !== "" && <Button title="Enviar" onPress={handleSubmit} />}
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: "#18191E"
  },
  innerContainer: {
    flex: 1
  },
  topContainer: {
    flex: 1,
    paddingHorizontal: 16
  },
  messagesContent: {
    flexGrow: 1,
    flexDirection: "column",
    justifyContent: "flex-end",
    alignItems: "flex-start"
  },
  messageContainer: {
    flexDirection: "row",
    marginTop: 16,
    alignItems: "center",
    padding: 8,
    borderRadius: 4,
    maxWidth: "75%"
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 50,
    overflow: "hidden",
    marginRight: 16
  },
  avatarImage: {
    width: 53,
    height: 53,
    borderRadius: 50
  },
  avatarContent: {
    fontSize: 30,
    textAlign: "center",
    textAlignVertical: "center"
  },
  messageContent: {
    flex: 1
  },
  bottomContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16
  },
  textInput: {
    flex: 1,
    backgroundColor: "#242529",
    borderRadius: 20,
    padding: 16,
    elevation: 2,
    height: 50,
    color: "#696969"
  },
  submitButton: {
    position: "absolute",
    right: 32
  }
});
