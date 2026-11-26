function App() {
  const style = {
    borderRadius: "50%",
    backgroundColor: "red",
    width: "100px",
    height: "100px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  };
  return (
    <div className="App" style>
      <div className="Numbers" style={{ display: "flex", gap: "10px",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div className="number" style={style}>1</div>
        <div className="number" style={style}>2</div>
        <div className="number" style={style}>3</div>
      </div>
      <p>this is paragraph</p>
      <div style={{ display: "flex", gap: "10px",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <button>Click me</button>
        <button>Click me</button>
      </div>
    </div>
  );
}

export default App;