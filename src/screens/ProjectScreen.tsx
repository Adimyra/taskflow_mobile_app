import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const ProjectScreen = () => {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>Frames / Projects</Text>
            <Text style={styles.subtext}>Manage your projects here</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    text: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    subtext: {
        fontSize: 16,
        color: 'gray',
    },
});

export default ProjectScreen;
