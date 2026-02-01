import { Component } from "react";
import { socket, USER_ID, getRoomId  } from "../network/socket";
import { drawingState } from "../state/drawingState";
import "./canvas.css";

class Canvas extends Component {
  canvas = null;
  ctx = null;

  drawing = false;
  currentStroke = null;   
  previewStroke = null;   

  componentDidMount() {
    this.canvas = document.getElementById("drawing-canvas");
    this.ctx = this.canvas.getContext("2d");

    this.resizeCanvas();
    window.addEventListener("resize", this.resizeCanvas);

    this.initSocket();
    this.initMouse();
    this.roomId = getRoomId();


    socket.emit("JOIN_ROOM", {
      roomId: this.roomId,
      userId: USER_ID,
    });
  }

  resizeCanvas = () => {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
    this.redraw();
  };


 initSocket() {
  socket.on("DRAW_PROGRESS", (stroke) => {
    this.previewStroke = stroke;
    this.redraw();
  });
  socket.on("SYNC_STATE", (strokes) => {
    drawingState.strokes = strokes;
    this.previewStroke = null;
    this.redraw();
  });
}


  initMouse() {
    const getPoint = (e) => {
      const r = this.canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    this.canvas.addEventListener("mousedown", (e) => {
      this.drawing = true;

      this.currentStroke = {
        id: crypto.randomUUID(),
        userId: USER_ID,
        color: this.props.color,
        size: this.props.size,
        tool: this.props.tool,
        points: [getPoint(e)],
      };
    });

    this.canvas.addEventListener("mousemove", (e) => {
      if (!this.drawing || !this.currentStroke) return;

      const point = getPoint(e);
      this.currentStroke.points.push(point);
      this.previewStroke = {
        ...this.currentStroke,
        points: [
          this.currentStroke.points.at(-2),
          point,
        ],
      };
      this.redraw();
      socket.emit("DRAW_PROGRESS", {
        roomId: this.roomId,
        stroke: this.previewStroke,
      });
    });

    this.canvas.addEventListener("mouseup", () => {
      if (!this.currentStroke) return;

      socket.emit("STROKE_COMMIT", {
        roomId: this.roomId,
        stroke: this.currentStroke,
      });

      this.currentStroke = null;
      this.previewStroke = null;
      this.drawing = false;
    });

    this.canvas.addEventListener("mouseleave", () => {
      this.currentStroke = null;
      this.previewStroke = null;
      this.drawing = false;
    });
  }

  drawStrokeSegment(stroke) {
    const pts = stroke.points;
    if (!pts || pts.length < 2) return;

    const from = pts[pts.length - 2];
    const to = pts[pts.length - 1];

    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";
    this.ctx.lineWidth = stroke.size;

    if (stroke.tool === "eraser") {
      this.ctx.globalCompositeOperation = "destination-out";
      this.ctx.strokeStyle = "rgba(0,0,0,1)";
    } else {
      this.ctx.globalCompositeOperation = "source-over";
      this.ctx.strokeStyle = stroke.color;
    }

    this.ctx.beginPath();
    this.ctx.moveTo(from.x, from.y);
    this.ctx.lineTo(to.x, to.y);
    this.ctx.stroke();
  }

  redraw() {
    if (!this.ctx) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    drawingState.strokes.forEach((stroke) => {
      for (let i = 1; i < stroke.points.length; i++) {
        this.drawStrokeSegment({
          ...stroke,
          points: [stroke.points[i - 1], stroke.points[i]],
        });
      }
    });
    if (this.previewStroke) {
      this.drawStrokeSegment(this.previewStroke);
    }
  }

  undo = () => socket.emit("UNDO", { roomId: this.roomId });
  redo = () => socket.emit("REDO", { roomId: this.roomId });

  render() {
    return (
      <div className="canvas-wrapper">
        <canvas id="drawing-canvas" />
      </div>
    );
  }
}

export default Canvas;
