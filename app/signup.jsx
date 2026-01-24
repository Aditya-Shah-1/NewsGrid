import { View, Text, StyleSheet, Image, Pressable, Animated, StatusBar, Platform, TextInput } from 'react-native'
import { useNavigation } from '@react-navigation/native';
import React from 'react'
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebaseConfig";


const signup = () => {
	const navigation = useNavigation();
	const router = useRouter();
	const scaleAnimEmail = React.useRef(new Animated.Value(1)).current;
	const scaleAnimGoogle = React.useRef(new Animated.Value(1)).current;
	const [email, setEmail] = React.useState('');
	const [username, setUsername] = React.useState('');
	const [password, setPassword] = React.useState('');

	const buttonDetectionEmail = (pressed) => {
		Animated.spring(scaleAnimEmail, {
			toValue: pressed ? 0.90 : 1,
			useNativeDriver: true,
			friction: 3,
			tension: 40,
		}).start();
	};

	const buttonDetectionGoogle = (pressed) => {
		Animated.spring(scaleAnimGoogle, {
			toValue: pressed ? 0.90 : 1,
			useNativeDriver: true,
			friction: 3,
			tension: 40,
		}).start();
	};

	function containsUppercase(str) {
			return /[A-Z]/.test(str);
	}

	function containsNumber(password) {
	// Check if the password contains a number
			return /\d/.test(password)
	}

	function containsSpecialChar(password) {
			return /[^a-zA-Z0-9]/.test(password)
	}

	const handleSignup = async (from) => {
			if (from == 'email') {
					if (
							containsUppercase(password) &&
							containsNumber(password) &&
							containsSpecialChar(password) &&
							password.length >= 8
					) {
							try {
									const userCredential = await createUserWithEmailAndPassword(auth, email, password);
									const user = userCredential.user;

									// Set display name
									await updateProfile(user, {
											displayName: username,
									});

									// 🗂️ Set Firestore defaults for this new user
									await setDoc(doc(db, "Preferences", user.uid), {
											initalCategory: "Latest",
											initalRegion: "International",
											local: "Atlanta",
											national: "US"
									});

									console.log("Signup successful:", user.email, user.displayName);
									router.replace("/(tabs)/home"); // redirect to home

							} catch (err) {
									console.error("Signup failed:", err.message);
									alert("Signup failed: " + err.message);
							}
					} else {
							alert(
									"Please make sure the password meets the following requirements: \n Contains at least 8 characters. \n Contains at least 1 number. \n Contains at least 1 capital letter. \n Contains at least one special character."
							);
					}
			} else if (from == 'google') {
					alert('This is temporarily disabled');
			}
	};


	return (
		<View style={styles.body}>
			<View style={styles.main}>
				<View style={styles.welcomeNews}>
					<Image
						style={styles.welcomeNewsImage}
						source={require('../assets/images/favicon.png')}
						accessible={true}
						accessibilityLabel="NewsGrid Logo"
					/>
					<Text style={styles.welcomeNewsText}>News Grid</Text>
				</View>
				<Text style={styles.loginText}>Sign Up</Text>
				<Text style={styles.emailLabel}>with email:</Text>
				<TextInput
					style={styles.input}
					placeholder="Username"
					placeholderTextColor="#aaa"
					value={username}
					onChangeText={setUsername}
				/>
				<TextInput
					style={styles.input}
					placeholder="Email"
					placeholderTextColor="#aaa"
					value={email}
					onChangeText={setEmail}
				/>
				<TextInput
					style={styles.input}
					placeholder="Password"
					placeholderTextColor="#aaa"
					secureTextEntry={true}
					value={password}
					onChangeText={setPassword}
				/>
				<Pressable 
					onPressIn={() => buttonDetectionEmail(true)}
					onPressOut={() => {
						buttonDetectionEmail(false);
						setTimeout(() => { handleSignup('email'); }, 300);
					}}
				>
					<Animated.View style={[styles.emailButton, { transform: [{ scale: scaleAnimEmail }] }]}>
						<Text style={styles.emailButtonText}>Continue</Text>
					</Animated.View>
				</Pressable>
				<Text style={styles.orText}>or with:</Text>
				<Pressable 
					onPressIn={() => buttonDetectionGoogle(true)}
					onPressOut={() => {
						buttonDetectionGoogle(false);
						setTimeout(() => { handleSignup('google') }, 300);
					}}
				>
					<Animated.View style={[styles.googleButton, { transform: [{ scale: scaleAnimGoogle }] }]}>
						<Text style={styles.googleButtonText}>Google</Text>
					</Animated.View>
				</Pressable>
				<View style={styles.loginRow}>
				<Text style={styles.gotoLoginText}>Already have an account? </Text>
					<Pressable onPress={() => router.push('/login')}>
						<Text style={styles.loginLinkText}>Login</Text>
					</Pressable>
			</View>
			</View>
				<Pressable onPress={() => router.push('_sitemap')}>
						<Text style={styles.loginLinkText}>Sitemap</Text>
				</Pressable>
		</View>
	)
}

export default signup

const styles = StyleSheet.create({
	body: {
		flex: 1,
		paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#242835",
	},
	main: {
		flexDirection: 'column',
		padding: 40,
		borderRadius: 30,
		backgroundColor: '#384055',
		alignItems: 'center',
		width: 335,
	},
	loginText: {
		fontSize: 30,
		fontWeight: '600',
		marginBottom: 5,
		color: '#fff9e1',
		marginTop: 10,
		marginBottom: 10,
	},
	welcomeNews:{
		flexDirection: 'row',
		justifyContent: 'center',
		alignItems: 'center',
		borderBottomColor: '#fff9e1',
		borderBottomWidth: 1,
		paddingBottom: 10,
	},
	welcomeNewsImage:{
		width: 30,
		height: 30,
		borderRadius: 7,
		position: 'relative',
	},
	welcomeNewsText:{
		fontSize: 30,
		marginLeft: 10,
		color: '#fff9e1',
		fontWeight: '600',
	},
	emailLabel:{
		fontSize: 18,
		color: '#fff9e1',
	},
	input: {
		width: 250,
		height: 45,
		borderColor: '#757fa1',
		borderWidth: 2,
		borderRadius: 10,
		paddingHorizontal: 15,
		marginTop: 15,
		color: '#fff9e1',
		backgroundColor: '#2f3445',
		fontSize: 16,
	},
	emailButton:{
		padding: 10,
		borderRadius: 10,
		borderWidth: 3,
		borderColor: '#757fa1',
		marginTop: 5,
		backgroundColor: '#da2d2e',
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.25,
		shadowRadius: 10, 
		elevation: 5,
		marginTop: 20,
	},
	emailButtonText:{
		fontSize: 20,
		color: 'rgba(255, 255, 255, 1)',
		fontWeight: '500',
	},
	googleButton:{
		padding: 10,
		borderRadius: 10,
		borderWidth: 3,
		borderColor: '#757fa1',
		backgroundColor: '#da2d2e',
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.25,
		shadowRadius: 10, 
		elevation: 5,
	},
	googleButtonText: {
		fontSize: 20,
		color: 'rgba(255, 255, 255, 1)',
		fontWeight: '500',
	},
	orText:{
		fontSize: 15,
		color: 'rgba(255, 255, 255, 1)',
		fontWeight: '500',
		marginTop: 10,
		marginBottom: 10,
	},
	gotoLoginText:{
		fontSize: 15,
		color: 'rgba(255, 255, 255, 1)',
		fontWeight: '500',
		marginTop: 10,
		marginBottom: 10,
	},
	loginLinkText:{
		fontSize: 15,
		color: 'rgba(137, 209, 238, 1)',
		textDecorationLine: 'underline',
		fontWeight: '500',
	},
	loginRow: {
		flexDirection: 'row',
		alignItems: 'center',
		marginTop: 10,
	},
})