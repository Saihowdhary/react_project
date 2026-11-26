function useState(initialValue) {
    return [initialValue, function (newState) {
        initialValue = newState;
    }];
}
export default useState;