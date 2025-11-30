/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);

// Enable hot reloading for development
if (module.hot) {
    module.hot.accept('./App', () => {
        const NextApp = require('./App').default;
        AppRegistry.registerComponent(appName, () => NextApp);
    });
}
