import { Component, createRef } from "react";
import Canvas from "./canvas/Canvas";
import Toolbar from "./toolbar/Toolbar";
import { FaShareSquare } from "react-icons/fa";
import "./App.css";

class App extends Component {
  state = {
    color: "#000000",
    size: 8,
    tool: "brush",
  };

  canvasRef = createRef();

  handleUndo = () => {
    this.canvasRef.current?.undo();
  };

  handleRedo = () => {
    this.canvasRef.current?.redo();
  };

  createRoom = () => {
  const roomId = crypto.randomUUID().slice(0, 8);
  window.location.href = `/?room=${roomId}`;
}


  render() {
    const { color, size, tool } = this.state;

    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          flexDirection: "column",
        }}
      > 
        <Toolbar
          color={color}
          size={size}
          tool={tool}
          onColor={(color) => this.setState({ color })}
          onSize={(size) => this.setState({ size })}
          onTool={(tool) => this.setState({ tool })}
          onUndo={this.handleUndo}
          onRedo={this.handleRedo}
        />

        <Canvas
          ref={this.canvasRef}
          color={color}
          size={size}
          tool={tool}
        />

        <button onClick={this.createRoom} className="share">
         <FaShareSquare />
        </button>

      </div>
    );
  }
}

export default App;
