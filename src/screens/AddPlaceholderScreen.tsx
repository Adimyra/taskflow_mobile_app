import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const AddPlaceholderScreen = () => {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>Add New Item</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1A1F2B', // Dark theme background
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
});

export default AddPlaceholderScreen;
